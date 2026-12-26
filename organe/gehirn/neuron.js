/* =====================================================================
   Neuron - Nervenzelle und Erregungsleitung
   Zoomstufe des Gehirns (#gehirn/neuron): eine allgemeine Nervenzelle, stark vergrößert und liegend (Modelleinheit frei, y nach oben, Betrachter in +z): Zellkörper mit fünf
   Dendriten und Axonhügel (ein gemeinsames Abstandsfeld, Fenster auf den Zellkern), Axon mit sieben Myelinscheiden und Ranvier-Schnürringen, zwei Endknöpfchen, synaptischer
   Spalt, zwei angedeutete Folgeneuronen, Oligodendrozyt, Astrozyt und Kapillare. Alles ist festgelegt, kein Zufall (kleine Unterschiede aus hash()).
   Die Erregungsleitung rechnet Jörns Simulation (neuron-reizleitung.html 1.0, Abschnitt "Simulation", ohne three.js, feste Schritte von 0,01 s aus der App-Uhr).
   Dazu Reiter Strukturen, Reiz, Myelin & MS, Krankheitsbilder und Medikamente (Kern.Szenarien.daten.neuron, Abschnitt 6b) und Üben.
   Das Schema (Lupe, Wirkort, Wettlauf) zeichnet organe/gehirn/neuron-schema.js, seine Texte und die Karten zu Psyche, Sucht, Demenz und Schmerz stehen in neuron-daten.js.
   Texte von Joern freigegeben: docs/freigaben/neuron-1-texte.md und neuron-2-texte.md.
   organ.start (Startansicht) und organ.form (Geometrie als reine Funktionen) dienen der Kamerafahrt aus dem Gehirn.
   ===================================================================== */
(function () {
'use strict';
var PI = Math.PI, DEG = PI / 180;

/* =====================================================================
   Inhalte (Daten, getrennt vom Code): Texte von Joern freigegeben (neuron-1-texte.md, Abschnitte A-G)
   ===================================================================== */
var STRUKTUREN = [
  { id: 'dendriten', de: 'Dendriten', lat: 'Dendrita', grp: 'Nervenzelle', col: 0xDFC393,
    txt: 'Verzweigte Fortsätze, die Signale von vielen anderen Nervenzellen empfangen und zum Zellkörper leiten.',
    facts: [['Aufgabe', 'Signale empfangen'], ['Richtung', 'zum Zellkörper hin'], ['Trägt', 'erregende und hemmende Synapsen']] },
  { id: 'zellkoerper', de: 'Zellkörper', lat: 'Soma, Perikaryon', grp: 'Nervenzelle', col: 0xF2DFB8,
    txt: 'Das Stoffwechselzentrum der Nervenzelle. Hier entstehen Eiweiße und Bausteine für die ganze Zelle, auch für das lange Axon. Ohne Sauerstoff und Glukose fällt er rasch aus.',
    facts: [['Aufgabe', 'versorgt die ganze Zelle'], ['Enthält', 'Zellkern, Mitochondrien, Nissl-Schollen'], ['Bedarf', 'ständig Sauerstoff und Glukose']] },
  { id: 'zellkern', de: 'Zellkern', lat: 'Nucleus', grp: 'Nervenzelle', col: 0xAC86A4,
    txt: 'Er enthält die Erbinformation und steuert, welche Eiweiße die Zelle herstellt. Reife Nervenzellen teilen sich nicht mehr. Verlorene Zellen im Großhirn werden deshalb praktisch nicht ersetzt.',
    facts: [['Enthält', 'DNA'], ['Steuert', 'Herstellung der Eiweiße'], ['Teilung', 'bei reifen Nervenzellen keine mehr']] },
  { id: 'axonhuegel', de: 'Axonhügel', lat: 'Colliculus axonis', grp: 'Nervenzelle', col: 0xD6C9A4,
    txt: 'Der Übergang vom Zellkörper zum Axon. Hier werden alle ankommenden Signale zusammengerechnet. Wird die Schwelle erreicht, startet ein Aktionspotenzial.',
    facts: [['Aufgabe', 'Signale zusammenrechnen (Summation)'], ['Regel', 'alles oder nichts'], ['Schwelle', 'ca. –55 mV, Ruhe ca. –70 mV']] },
  { id: 'axon', de: 'Axon', lat: 'Neuritum', grp: 'Nervenzelle', col: 0xA9CFE0,
    txt: 'Der lange Fortsatz leitet das Aktionspotenzial vom Zellkörper weg. Axone aus der motorischen Rinde reichen bis ins Rückenmark. Im Modell ist das Axon stark verkürzt.',
    facts: [['Aufgabe', 'Signal weiterleiten'], ['Länge', 'unter 1 mm bis etwa 1 m'], ['Richtung', 'vom Zellkörper weg']] },
  { id: 'myelin', de: 'Myelinscheide', lat: 'Vagina myelini', grp: 'Nervenzelle', col: 0xF4EFE3,
    txt: 'Eine fettreiche Hülle, die in vielen Lagen um das Axon gewickelt ist. Sie isoliert und macht die Leitung schnell.',
    facts: [['Aufgabe', 'isolieren, Leitung beschleunigen'], ['Tempo', 'mit Myelin bis etwa 100 m/s, ohne etwa 1 m/s'], ['Erkrankung', 'Multiple Sklerose']] },
  { id: 'schnuerring', de: 'Ranvier-Schnürring', lat: 'Nodus interruptionis myelini', grp: 'Nervenzelle', col: 0xAD9569,
    txt: 'Die kurze Lücke zwischen zwei Myelinscheiden. Hier sitzen viele Natriumkanäle, hier entsteht das Aktionspotenzial jedes Mal neu. Das Signal „springt“ von Ring zu Ring.',
    facts: [['Aufgabe', 'Signal erneuern'], ['Besonderheit', 'viele Natriumkanäle'], ['Fachbegriff', 'saltatorische Erregungsleitung']] },
  { id: 'endknopf', de: 'Endknöpfchen', lat: 'Bouton terminal', grp: 'Nervenzelle', col: 0xF0D9B2,
    txt: 'Das verdickte Ende des Axons. Kommt ein Aktionspotenzial an, gibt es Botenstoff in den synaptischen Spalt ab.',
    facts: [['Enthält', 'Bläschen (Vesikel) mit Botenstoff'], ['Auslöser', 'Calcium strömt ein'], ['Botenstoff hier', 'Glutamat']] },
  { id: 'spalt', de: 'Synaptischer Spalt', lat: 'Fissura synaptica', grp: 'Nervenzelle', col: 0x8FF0D0,
    txt: 'Der schmale Zwischenraum zwischen Endknöpfchen und Folgezelle. Der Botenstoff überquert ihn und bindet an die Rezeptoren.',
    facts: [['Breite', 'ca. 20–30 nm'], ['Überträger', 'Botenstoff (Neurotransmitter)'], ['Danach', 'Abbau oder Wiederaufnahme']] },
  { id: 'folgeneuron', de: 'Folgeneuron', lat: 'Postsynaptisches Neuron', grp: 'Nervenzelle', col: 0xC4B49C,
    txt: 'Die nächste Nervenzelle in der Kette. Ob sie selbst ein Signal auslöst, hängt von der Summe aller Eingänge ab.',
    facts: [['Aufgabe', 'Signal empfangen und verrechnen'], ['Beispiel', 'Nervenzelle im Rückenmark, die einen Muskel steuert']] },
  { id: 'oligo', de: 'Oligodendrozyt', lat: 'Oligodendrocytus', grp: 'Umgebung', col: 0x6FB5AE,
    txt: 'Eine Stützzelle, die in Gehirn und Rückenmark das Myelin bildet. Eine einzige Zelle umhüllt mit ihren Fortsätzen viele Abschnitte verschiedener Axone. In den Nerven des Körpers übernehmen das die Schwann-Zellen.',
    facts: [['Aufgabe', 'Myelin bilden'], ['Ort', 'Gehirn und Rückenmark'], ['Bei MS', 'Angriffsziel des Immunsystems sind Myelin und diese Zellen']] },
  { id: 'astro', de: 'Astrozyt', lat: 'Astrocytus', grp: 'Umgebung', col: 0xD2B866,
    txt: 'Eine sternförmige Stützzelle. Sie liegt mit ihren Fortsätzen an Kapillaren und Synapsen, versorgt die Nervenzelle und nimmt überschüssiges Kalium und Glutamat auf.',
    facts: [['Aufgabe', 'versorgen, aufräumen'], ['Kontakt', 'Kapillare und Synapse'], ['Beteiligt an', 'Blut-Hirn-Schranke']] },
  { id: 'kapillare', de: 'Kapillare', lat: 'Vas capillare', grp: 'Umgebung', col: 0xD8463C,
    txt: 'Das feinste Blutgefäß bringt Sauerstoff und Glukose. Seine Wandzellen sind dicht verbunden und bilden die Blut-Hirn-Schranke: Viele Stoffe und Medikamente gelangen nicht hindurch.',
    facts: [['Bringt', 'Sauerstoff und Glukose'], ['Schranke', 'Blut-Hirn-Schranke'], ['', 'Das Gehirn verbraucht etwa 20 % des Sauerstoffs in Ruhe']] }
];

/* Bedienelemente (Markup), wird von aufbauen in umg.bereich eingesetzt */
var MARKUP = `<div id="title">
  <div class="kicker">Gehirn &middot; Neuron</div>
  <h1>Nervenzelle &amp; <em>Erregungsleitung</em></h1>
  <div class="sub">Empfängt Signale, rechnet sie zusammen und leitet sie als Aktionspotenzial bis zur nächsten Nervenzelle.</div>
</div>

<div class="panel" id="tools">
  <div class="trow">
    <span class="cap">Ausschnitt</span>
    <button id="cam0" class="gh on">Übersicht</button>
    <button id="cam1" class="gh">Zellkörper</button>
    <button id="cam2" class="gh">Axon</button>
    <button id="cam3" class="gh">Endknöpfchen</button>
    <button id="bSchema" class="gh" aria-pressed="false" title="Lupe auf sechs Orte der Nervenzelle">Schema</button>
  </div>
  <div class="trow">
    <span class="cap">Ansicht</span>
    <button id="bSee" class="gh" aria-pressed="false">Durchsicht</button>
    <button id="bLab" class="gh on" aria-pressed="true">Beschriftung</button>
    <button id="bUmg" class="gh on" aria-pressed="true" title="Stützzellen und Kapillare ein- oder ausblenden">Umgebung</button>
  </div>
  <div class="trow">
    <span class="cap">Strömung</span>
    <button id="bPlay" class="gh on">Pause</button>
    <button id="bS0" class="gh">langsam</button>
    <button id="bS1" class="gh on">normal</button>
    <button id="bS2" class="gh">schnell</button>
  </div>
</div>

<div class="panel" id="rail"></div>

<div class="panel" id="schema" aria-label="Schema"></div>
<div id="schRing" aria-hidden="true"></div>

<div class="panel" id="mess">
  <div class="m-volt">
    <span class="m-cap">Spannung am Axonhügel</span>
    <svg class="m-v" viewBox="0 0 70 62" width="70" height="62" aria-hidden="true"></svg>
    <svg class="m-h" viewBox="0 0 104 22" width="104" height="22" aria-hidden="true"></svg>
  </div>
  <div class="m-proto">
    <span class="m-cap">Am Folgeneuron:</span>
    <div class="m-reihe" id="proto" aria-live="polite"></div>
    <div class="m-leg" id="protoLeg"></div>
  </div>
</div>

<div class="panel" id="legend">
  <h4>Lesehilfe</h4>
  <p><i class="lg" style="background:#A9CFE0"></i> innen negativ (Ruhe)<br>
  <i class="lg" style="background:#F0963C"></i> innen positiv (erregt)<br>
  <i class="lg rd" style="background:#2E8B57"></i> erregende Synapse<br>
  <i class="lg" style="background:#7D4FA8"></i> hemmende Synapse<br>
  <i class="lg rd" style="background:#F7C518"></i> Signal<br>
  <i class="lg pf" style="background:#F7C518"></i> Sprung von Schnürring zu Schnürring</p>
  <p class="note">Das Signal ist stark verlangsamt, das Axon stark verkürzt. Größen und Farben sind nicht maßstäblich.</p>
</div>

<div class="panel" id="info">
  <button class="cls" id="bCls" aria-label="Schließen">&times;</button>
  <span class="lat" id="iLat"></span>
  <h3 id="iDe"></h3>
  <p id="iTx"></p>
  <dl id="iDl"></dl>
</div>

<div class="panel" id="scard">
  <button class="gh hbtn" id="sClose" aria-label="Schließen">&times;</button>
  <div class="kick" id="sKick"></div>
  <h3 id="sTitle"></h3>
  <div class="lead" id="sLead"></div>
  <div class="after" id="sAfter"></div>
  <div class="qa" id="sQa" style="display:none"><span class="score" id="sScore"></span><button class="gh" id="qNext">Nächste</button><button class="gh" id="qStop">Beenden</button></div>
</div>`;

/* Ueben "Strukturen finden": in welchen Ausschnitten (Nummer wie AUSSCHNITTE) eine Struktur sicher im Bild liegt und sich antippen laesst (der erste Eintrag ist der Ausschnitt, in den das Ueben wechselt);
   nicht aufgefuehrte Strukturen gibt es in der Uebersicht. */
var NUR_INNEN = { zellkoerper: [1], zellkern: [1], axonhuegel: [1], schnuerring: [2], spalt: [3] };
/* Ueben "Wege verfolgen": ein Weg (neuron-1-texte.md Abschnitt G); Station = Liste von Struktur-ids, an = Ausschnitt fuer diese Station */
var WEGE = [
  { titel: 'Weg des Signals', aufgabe: 'Tippe die Stationen der Reihe nach an.',
    stationen: [{ ids: ['dendriten'], an: 0 }, { ids: ['zellkoerper'], an: 1 }, { ids: ['axonhuegel'], an: 1 }, { ids: ['axon'], an: 2 }, { ids: ['schnuerring'], an: 2 }, { ids: ['endknopf'], an: 3 }, { ids: ['spalt'], an: 3 }, { ids: ['folgeneuron'], an: 3 }],
    abschluss: 'Geschafft.' }
];
var organ = { renderer: {}, aufbauen: aufbauen };

/* =====================================================================
   Form (feste Größen): reine Funktionen, die Geometrie als Daten liefern (organ.form). Erst der Aufruf erzeugt three.js-Objekte.
   Zellen (Zellkörper mit Dendriten und Axonhügel, Folgeneuronen, Stützzellen) sind Abstandsfelder mit Surface Nets (core/sdf.js), die langen Teile (Axon, Myelin,
   Fasern, Kapillare) sind Schläuche mit veränderlichem Radius entlang glatter Kurven (sweep).
   ===================================================================== */
function hash(i) { var s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); }
function sstep(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function rausch(x, y, z) {   /* Wertrauschen 0..1 (Gitter, trilinear) fuer die Flecken beim Aufloesen */
  var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  var h = function (i, j, k) { return hash(i * 1.37 + j * 7.91 + k * 13.73); };
  var m = function (a, b, t) { return a + (b - a) * t * t * (3 - 2 * t); };
  return m(m(m(h(xi, yi, zi), h(xi + 1, yi, zi), xf), m(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), xf), yf),
    m(m(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), xf), m(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), xf), yf), zf);
}
function v3(x, y, z) { return new THREE.Vector3(x, y, z); }

var SOMA = [-4.4, 2.8, 0], SOMA_R = [1.32, 1.18, 1.12];
var KERN_P = [-4.45, 2.82, 0.42], KERN_R = 0.5;
var FENSTER = [-4.45, 2.82, 1.85], FENSTER_R = 1.22;        /* Kugelausschnitt vorn im Zellkoerper */
var HU0 = [-3.85, 2.42, 0], HU1 = [-2.75, 1.7, 0.02], HU_R0 = 0.72, HU_R1 = 0.2;   /* Axonhuegel */
var AXON_P = [[-3.3, 2.0, 0], [-1.4, 1.1, 0.25], [0.9, -0.3, 0], [2.9, -2.1, -0.25], [4.0, -3.3, 0]];
var AXON_R = 0.2, U0 = 0.07;                                 /* Axonradius; ab U0 (Bruchteil der Kurve) beginnen die 56 Abschnitte der Simulation */
var KNOPF = [[5.3, -2.9, 0.3], [4.3, -4.7, 0.2]];
var KNOPF_D = [[0.93, 0.34, -0.08], [0.9, -0.43, -0.06]];    /* Richtung zur Folgezelle */
var KNOPF_R = 0.4;
var FOLGE = [[7.25, -2.15, 0.2], [6.35, -5.7, 0.1]];
var OLIGO = [1.55, 1.55, -0.15];
var ASTRO = [-1.3, -2.45, -0.6];
var KAP_P = [[-7.6, -2.5, -1.1], [-5.6, -4.0, -1.0], [-3.2, -4.35, -0.9], [-1.1, -3.95, -1.0], [0.4, -4.45, -1.1], [2.0, -5.0, -1.0]];
var KAP_R = 0.45;
var NSIM = 56, TEXB = 58;                                    /* Abschnitte der Simulation, Breite der Farbtextur (56 = Aeste) */

/* Dendriten: fuenf Staemme, je 2 bis 3 Aeste, dazu kurze Dornen (alle Lagen aus hash) */
var DEN_DIR = [[-0.05, 0.98, 0.2], [-0.78, 0.55, -0.32], [-0.97, -0.12, 0.3], [-0.58, -0.78, -0.22], [0.66, 0.7, 0.28]];
var DEN_LEN = [2.55, 2.5, 2.2, 2.5, 2.5];
var dendMerker = null;
function dendriten() {
  if (dendMerker) return dendMerker;
  var ketten = [], pfade = [], seed = 1;
  var rnd = function () { seed++; return hash(seed * 1.618) - 0.5; };
  var quer = function (d) { var q = v3(rnd(), rnd(), rnd() * 1.4); q.addScaledVector(d, -q.dot(d)); return q.normalize(); };
  var ast = function (start, dir, len, r0, r1, n, biege) {   /* gebogener, sich verjuengender Ast aus n Stuecken */
    var pts = [start.clone()], d = dir.clone().normalize(), q = quer(d), p = start.clone(), segs = [], i;
    for (i = 1; i <= n; i++) {
      var nd = d.clone().addScaledVector(q, Math.sin(i / n * PI * 1.6) * biege).normalize();
      var np = p.clone().addScaledVector(nd, len / n);
      segs.push([p.x, p.y, p.z, np.x, np.y, np.z, r0 + (r1 - r0) * (i - 1) / n, r0 + (r1 - r0) * i / n]);
      p = np; pts.push(p.clone());
    }
    ketten.push(segs);
    return { pts: pts, dir: p.clone().sub(pts[n - 1]).normalize(), segs: segs };
  };
  var dorn = function (seg) {
    var a = v3(seg[0], seg[1], seg[2]), b = v3(seg[3], seg[4], seg[5]), d = b.clone().sub(a).normalize(), q = quer(d), r = seg[6];
    var s = a.clone().lerp(b, 0.5), e = s.clone().addScaledVector(q, r + 0.11);
    ketten.push([[s.x, s.y, s.z, e.x, e.y, e.z, 0.042, 0.066]]);
  };
  DEN_DIR.forEach(function (dd, k) {
    var d = v3(dd[0], dd[1], dd[2]).normalize(), c = v3(SOMA[0], SOMA[1], SOMA[2]);
    var st = c.clone().addScaledVector(d, 0.75), len = DEN_LEN[k];
    var stamm = ast(st, d, len * 0.6, 0.31, 0.15, 5, 0.12);
    var ende = stamm.pts[5], q = quer(stamm.dir), kinder = k % 2 ? 2 : 3, j;
    var pfad = stamm.pts.slice();
    for (j = 0; j < kinder; j++) {
      var w = j === 0 ? 0.62 : (j === 1 ? -0.7 : 0.05);
      var nd = stamm.dir.clone().addScaledVector(j === 2 ? v3(0, 0, 1) : q, j === 2 ? 0.55 * (k % 4 ? 1 : -1) : w).normalize();
      var zweig = ast(ende, nd, len * (0.5 + 0.16 * hash(k * 7 + j)) * (j === 2 ? 0.7 : 1), 0.135, 0.065, 5, 0.2);
      if (j === 0 && k !== 3) { var m = zweig.pts[2], nn = zweig.dir.clone().addScaledVector(quer(zweig.dir), 0.9).normalize(); ast(m, nn, len * 0.26, 0.09, 0.062, 3, 0.12); }
      dorn(zweig.segs[1]); if (j < 2) dorn(zweig.segs[3]);
    }
    dorn(stamm.segs[3]);
    pfade.push(pfad);
  });
  dendMerker = { ketten: ketten, pfade: pfade };
  return dendMerker;
}

/* Abstandsfeld aus Ketten (je Kette Kapselstuecke, hart vereinigt) und Kugeln/Ellipsoiden, weich vereinigt mit Weite k; weit entfernte Ketten werden uebersprungen */
function kettenFeld(ketten, k) {
  var S = Kern.SDF, boxen = ketten.map(function (segs) {
    var b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    segs.forEach(function (s) { var r = Math.max(s[6], s[7]), i; for (i = 0; i < 3; i++) { b[i] = Math.min(b[i], s[i] - r, s[i + 3] - r); b[i + 3] = Math.max(b[i + 3], s[i] + r, s[i + 3] + r); } });
    return b;
  });
  return function (x, y, z, d) {   /* d: Startwert (z. B. der Zellkoerper) */
    var i, j;
    for (i = 0; i < ketten.length; i++) {
      var b = boxen[i];
      var ex = Math.max(b[0] - x, 0, x - b[3]), ey = Math.max(b[1] - y, 0, y - b[4]), ez = Math.max(b[2] - z, 0, z - b[5]);
      if (ex * ex + ey * ey + ez * ez > 0 && Math.sqrt(ex * ex + ey * ey + ez * ez) > d + k) continue;
      var m = 1e9, segs = ketten[i];
      for (j = 0; j < segs.length; j++) { var s = segs[j], v = S.kapsel(x, y, z, s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7]); if (v < m) m = v; }
      d = S.smin(d, m, k);
    }
    return d;
  };
}
/* Feld auf dem Gitter auswerten (synchron): grob in Bloecken, genau nur nahe der Flaeche (Verfahren wie Kern.SDF.evalFeld) */
function feldAus(G, fn) {
  var nx = G.nx, ny = G.ny, nz = G.nz, h = G.h, o = G.o, B = 4, F = new Float32Array(nx * ny * nz), grenze = 1.2 * B * h * 1.732, ib, jb, kb, i, j, k;
  for (kb = 0; kb < nz; kb += B) for (jb = 0; jb < ny; jb += B) for (ib = 0; ib < nx; ib += B) {
    var mitte = fn(o[0] + (ib + B / 2) * h, o[1] + (jb + B / 2) * h, o[2] + (kb + B / 2) * h), fern = Math.abs(mitte) > grenze;
    for (k = kb; k < Math.min(kb + B, nz); k++) for (j = jb; j < Math.min(jb + B, ny); j++) for (i = ib; i < Math.min(ib + B, nx); i++)
      F[i + nx * (j + ny * k)] = fern ? mitte : fn(o[0] + i * h, o[1] + j * h, o[2] + k * h);
  }
  return F;
}
/* Flaeche eines Feldes mit Normalen aus dem Feld: { pos, nor, idx } */
function flaeche(fn, bounds, h) {
  var G = Kern.SDF.makeGrid(bounds, h), m = Kern.SDF.surfaceNets(G, feldAus(G, fn)), p = m.positions, nor = new Float32Array(p.length), i, e = 0.02;
  for (i = 0; i < p.length; i += 3) {
    var x = p[i], y = p[i + 1], z = p[i + 2];
    var gx = fn(x + e, y, z) - fn(x - e, y, z), gy = fn(x, y + e, z) - fn(x, y - e, z), gz = fn(x, y, z + e) - fn(x, y, z - e), l = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
    nor[i] = gx / l; nor[i + 1] = gy / l; nor[i + 2] = gz / l;
  }
  return { pos: p, nor: nor, idx: m.index };
}
function geoAus(f, attr, idx) {
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(f.pos, 3));
  if (f.nor) g.setAttribute('normal', new THREE.BufferAttribute(f.nor, 3));
  Object.keys(attr || {}).forEach(function (k) { g.setAttribute(k, attr[k]); });
  g.setIndex(new THREE.BufferAttribute(idx || f.idx, 1));
  if (!f.nor) g.computeVertexNormals();
  return g;
}

/* Zellkoerper, Dendriten und Axonhuegel: ein Feld, einmal vernetzt, die Dreiecke dann nach Bereich auf drei Netze verteilt (gemeinsame Ecken und Normalen) */
function zelleGeo() {
  var S = Kern.SDF, D = dendriten(), ketten = kettenFeld(D.ketten, 0.2);
  var soma = function (x, y, z) {
    var d = S.ellipsoid(x, y, z, SOMA[0], SOMA[1], SOMA[2], SOMA_R[0], SOMA_R[1], SOMA_R[2]);
    return d + 0.06 * Math.sin(2.7 * x + 1) * Math.sin(2.3 * y) * Math.sin(2.9 * z + 2);
  };
  var hueg = function (x, y, z) { return S.kapsel(x, y, z, HU0[0], HU0[1], HU0[2], HU1[0], HU1[1], HU1[2], HU_R0, HU_R1); };
  var fenster = function (x, y, z) { return FENSTER_R - Math.sqrt((x - FENSTER[0]) * (x - FENSTER[0]) + (y - FENSTER[1]) * (y - FENSTER[1]) + (z - FENSTER[2]) * (z - FENSTER[2])); };
  var fn = function (x, y, z) {
    var d = S.smin(soma(x, y, z), hueg(x, y, z), 0.3);
    d = ketten(x, y, z, d);
    return S.smax(d, fenster(x, y, z), 0.12);
  };
  var f = flaeche(fn, [[-8.6, -0.9, -2.3], [-2.2, 6.8, 2.3]], 0.062);
  var n = f.pos.length / 3, col = new Float32Array(n * 3), aR = new Float32Array(n), aD = new Float32Array(n), aB = new Float32Array(n), teil = new Uint8Array(n), i;
  var cZ = new THREE.Color(0xDFC393).convertSRGBToLinear(), cS = new THREE.Color(0xF2DFB8).convertSRGBToLinear(), c = new THREE.Color();
  for (i = 0; i < n; i++) {
    var x = f.pos[i * 3], y = f.pos[i * 3 + 1], z = f.pos[i * 3 + 2];
    var ds = soma(x, y, z), dh = hueg(x, y, z), fe = fenster(x, y, z);
    c.copy(cZ).lerp(cS, sstep(-0.07, 0.0, fe));                 /* Schnittflaeche des Fensters heller */
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    var hx = HU1[0] - HU0[0], hy = HU1[1] - HU0[1], t = ((x - HU0[0]) * hx + (y - HU0[1]) * hy) / (hx * hx + hy * hy);
    aB[i] = dh < 0.12 ? sstep(0.3, 1.0, t) : 0;
    aD[i] = Math.sqrt((x - SOMA[0]) * (x - SOMA[0]) + (y - SOMA[1]) * (y - SOMA[1]) + z * z);
    if (dh < 0.09 && t > 0.3 && dh <= ds + 0.02) teil[i] = 2; else if (ds < 0.16 || fe > -0.12) teil[i] = 1; else teil[i] = 0;
    aR[i] = teil[i] ? 1.0 + 1.15 * (1 - sstep(-0.3, -0.04, fe)) : Math.max(0.06, 0.34 - 0.09 * (aD[i] - 1.2));
  }
  var listen = [[], [], []], idx = f.idx;
  for (i = 0; i < idx.length; i += 3) {
    var a = teil[idx[i]], b = teil[idx[i + 1]], d = teil[idx[i + 2]], k = a === b || a === d ? a : (b === d ? b : a);
    listen[k].push(idx[i], idx[i + 1], idx[i + 2]);
  }
  var attr = { color: new THREE.BufferAttribute(col, 3), aR: new THREE.BufferAttribute(aR, 1), aD: new THREE.BufferAttribute(aD, 1), aB: new THREE.BufferAttribute(aB, 1) };
  var pa = new THREE.BufferAttribute(f.pos, 3), na = new THREE.BufferAttribute(f.nor, 3);
  return listen.map(function (l) {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', pa); g.setAttribute('normal', na);
    Object.keys(attr).forEach(function (k) { g.setAttribute(k, attr[k]); });
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(l), 1));
    return g;
  });
}
/* Hilfen fuer Kugel-/Ellipsenkoerper mit Fortsaetzen (Folgeneuronen, Stuetzzellen) */
function zellFeld(koerper, ketten, k, bounds, h) {
  var S = Kern.SDF, kf = kettenFeld(ketten, k);
  var fn = function (x, y, z) {
    var d = S.ellipsoid(x, y, z, koerper[0], koerper[1], koerper[2], koerper[3], koerper[4], koerper[5]);
    d += 0.04 * Math.sin(5 * x + 1) * Math.sin(4 * y + 2) * Math.sin(4.5 * z);
    return kf(x, y, z, d);
  };
  var f = flaeche(fn, bounds, h);
  return geoAus(f);
}
function kette(pts, radien) {
  var s = [], i;
  for (i = 0; i < pts.length - 1; i++) s.push([pts[i][0], pts[i][1], pts[i][2], pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], radien[i], radien[i + 1]]);
  return s;
}
function plus(a, d, l) { return [a[0] + d[0] * l, a[1] + d[1] * l, a[2] + d[2] * l]; }
function folgeGeo(i) {
  var c = FOLGE[i], k = KNOPF[i], d = KNOPF_D[i], e = plus(k, d, 0.74), m = [(e[0] + c[0]) / 2 + 0.05, (e[1] + c[1]) / 2 + (i ? 0.05 : 0.1), (e[2] + c[2]) / 2];
  var ketten = [kette([plus(k, d, 0.72), m, c], [0.36, 0.22, 0.36])];
  var st = i ? [[[0.75, 0.3, 0.1], 1.45], [[-0.35, -0.9, -0.2], 1.25], [[0.5, -0.65, 0.3], 1.3]] : [[[0.55, 0.8, -0.1], 1.55], [[0.95, -0.2, 0.2], 1.35], [[0.15, -0.9, -0.35], 1.3]];
  st.forEach(function (s, j) { var p1 = plus(c, s[0], s[1] * 0.65), p2 = plus(c, s[0], s[1]); p1[1] += 0.14 * (j - 1); ketten.push(kette([c, p1, p2], [0.34, 0.14, 0.08])); });
  return zellFeld([c[0], c[1], c[2], 0.82, 0.72, 0.68], ketten, 0.25, [[c[0] - 2.4, c[1] - 1.9, c[2] - 1.2], [c[0] + 1.9, c[1] + 1.8, c[2] + 1.2]], 0.075);
}
function axonKurve() { return new THREE.CatmullRomCurve3(AXON_P.map(function (p) { return v3(p[0], p[1], p[2]); }), false, 'centripetal'); }
function uSim(i) { return U0 + (1 - U0) * i / NSIM; }        /* Bruchteil der Kurve am Anfang des Abschnitts i */
function mitteAbschnitt(k) { return (8 * k + 1 + (k < 6 ? 8 * k + 8 : 55)) / 2; }
function oligoGeo() {
  var cu = axonKurve(), ketten = [];
  [2, 3, 4].forEach(function (k) {
    var p = cu.getPointAt(uSim(mitteAbschnitt(k))), o = v3(OLIGO[0], OLIGO[1], OLIGO[2]);
    var rand = p.clone().addScaledVector(o.clone().sub(p).normalize(), 0.36), m = o.clone().lerp(rand, 0.5); m.y += 0.16; m.x += 0.1 * (k - 3);
    var vor = m.clone().lerp(rand, 0.62);
    ketten.push(kette([o.toArray(), m.toArray(), vor.toArray(), rand.toArray()], [0.17, 0.07, 0.065, 0.2]));
  });
  [[0.3, 0.9, 0.2], [0.9, 0.2, -0.4]].forEach(function (d) { ketten.push(kette([OLIGO, plus(OLIGO, d, 0.75)], [0.14, 0.05])); });
  return zellFeld([OLIGO[0], OLIGO[1], OLIGO[2], 0.42, 0.38, 0.36], ketten, 0.18, [[-1.2, -2.0, -1.0], [3.4, 2.8, 0.8]], 0.052);
}
function astroGeo() {
  var cu = axonKurve(), kap = new THREE.CatmullRomCurve3(KAP_P.map(function (p) { return v3(p[0], p[1], p[2]); }), false, 'centripetal');
  var c = v3(ASTRO[0], ASTRO[1], ASTRO[2]), ketten = [];
  var arm = function (ziel, r1, biege, seed) {
    var m1 = c.clone().lerp(ziel, 0.35), m2 = c.clone().lerp(ziel, 0.7);
    m1.x += biege * (hash(seed) - 0.5); m1.y += biege * (hash(seed + 1) - 0.5); m2.x += biege * (hash(seed + 2) - 0.5); m2.y += biege * (hash(seed + 3) - 0.5);
    ketten.push(kette([c.toArray(), m1.toArray(), m2.toArray(), ziel.toArray()], [0.22, 0.11, 0.075, r1]));
  };
  var fuss = kap.getPointAt(0.55), auf = c.clone().sub(fuss).normalize();
  arm(fuss.clone().addScaledVector(auf, KAP_R + 0.02), 0.24, 0.3, 3);          /* Endfuesschen an der Kapillare */
  arm(v3(-3.85, 1.72, -0.55), 0.17, 1.1, 9);                                    /* am Zellkoerper */
  [[1.0, 0.45, 0.1, 1.5], [1.4, -0.35, -0.2, 1.35], [-1.0, -0.1, 0.25, 1.7], [-0.6, 0.8, -0.3, 1.35], [0.15, 1.0, 0.35, 1.2], [0.55, -0.85, 0.3, 1.0]].forEach(function (d, i) {
    var dir = v3(d[0], d[1], d[2]).normalize(); arm(c.clone().addScaledVector(dir, d[3]), 0.045, 0.45, 20 + i * 5);
  });
  return zellFeld([ASTRO[0], ASTRO[1], ASTRO[2], 0.44, 0.4, 0.36], ketten, 0.2, [[-4.4, -4.4, -1.6], [0.6, 2.2, 0.3]], 0.055);
}

/* Schlauch entlang von Punkten: rad(t, j) Radius, n Ecken im Umfang; bogen = [von, bis] (0 = vorn, zum Betrachter; fehlt er, ganzer Umfang). Schreibt in den Bauplan b:
   pos, achs (Punkt auf der Mittellinie je Ecke), t (Lage 0..1), idx */
function bauplan() { return { pos: [], achs: [], t: [], idx: [] }; }
function sweep(b, pts, rad, n, bogen) {
  var m = pts.length, i, j, nb = bogen ? n + 1 : n, basis = b.pos.length / 3, vorn = v3(0, 0, 1), alt = null;
  for (i = 0; i < m; i++) {
    var p = pts[i], tg = pts[Math.min(m - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), t = i / (m - 1), r = rad(t, i);
    var n1 = (alt || vorn).clone(); n1.addScaledVector(tg, -n1.dot(tg));
    if (n1.lengthSq() < 1e-6) n1.set(0, 1, 0).addScaledVector(tg, -tg.y);
    n1.normalize(); if (!bogen && alt) alt = n1; else if (!bogen) alt = n1;
    var n2 = tg.clone().cross(n1);
    for (j = 0; j < nb; j++) {
      var w = bogen ? bogen[0] + (bogen[1] - bogen[0]) * j / n : 2 * PI * j / n, c = Math.cos(w) * r, s = Math.sin(w) * r;
      b.pos.push(p.x + n1.x * c + n2.x * s, p.y + n1.y * c + n2.y * s, p.z + n1.z * c + n2.z * s);
      b.achs.push(p.x, p.y, p.z); b.t.push(t);
    }
  }
  for (i = 0; i < m - 1; i++) for (j = 0; j < n; j++) {
    var a = basis + i * nb + j, q = basis + i * nb + (j + 1) % nb, c2 = a + nb, d2 = q + nb;
    b.idx.push(a, q, c2, q, d2, c2);
  }
  return b;
}
function planGeo(b, mehr) {
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.pos), 3));
  g.setAttribute('aAx', new THREE.BufferAttribute(new Float32Array(b.achs), 3));
  Object.keys(mehr || {}).forEach(function (k) { g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(mehr[k]), 1)); });
  g.setIndex(b.idx);
  g.computeVertexNormals();
  return g;
}
function punkte(cu, u0, u1, n) { var p = [], i; for (i = 0; i <= n; i++) p.push(cu.getPointAt(Math.max(0, Math.min(1, u0 + (u1 - u0) * i / n)))); return p; }
function kurvePkt(list) { return new THREE.CatmullRomCurve3(list.map(function (p) { return v3(p[0], p[1], p[2]); }), false, 'centripetal'); }
function flecken(g) { var p = g.attributes.position, a = new Float32Array(p.count), i; for (i = 0; i < p.count; i++) a[i] = rausch(p.getX(i) * 7, p.getY(i) * 7, p.getZ(i) * 7); g.setAttribute('aFk', new THREE.BufferAttribute(a, 1)); return g; }
function texU(sim) { return (Math.max(0, Math.min(NSIM - 1, sim)) + 0.5) / TEXB; }   /* Stelle der Farbtextur zum Abschnitt (auch zwischen zweien) */
function astPunkte(i) {   /* Ast vom Ende des Axons zum Endknoepfchen i */
  var a = AXON_P[4], k = KNOPF[i], d = KNOPF_D[i], v = plus(k, d, -0.62), pre = plus(a, [0.33, -0.55, -0.02], 0.55);
  return kurvePkt([a, [i ? pre[0] : a[0] + 0.45, i ? pre[1] : a[1] + 0.3, i ? 0.1 : 0.14], v, plus(k, d, -0.22)]).getPoints(36);
}
function axonGeo() {
  var cu = axonKurve(), b = bauplan(), aS = [], i, j;
  var n = 150, pts = punkte(cu, 0.045, 1, n);
  sweep(b, pts, function () { return AXON_R; }, 16);
  for (i = 0; i <= n; i++) { var u = 0.045 + 0.955 * i / n, s = (u - U0) / (1 - U0) * NSIM - 0.5; for (j = 0; j < 16; j++) aS.push(texU(s)); }
  [0, 1].forEach(function (k) {
    var v0 = b.pos.length / 3;
    sweep(b, astPunkte(k), function (t) { return 0.19 - 0.05 * sstep(0, 0.7, t); }, 14);
    for (i = v0; i < b.pos.length / 3; i++) aS.push((NSIM + 0.5) / TEXB);
  });
  return flecken(planGeo(b, { aS: aS }));
}
/* Myelinscheide k (0..6): an den Enden weich auf das Axon zulaufend; die erste ist vorn aufgeschnitten, die gewickelten Lagen liegen als Stufen frei */
function scheide(k) {
  var cu = axonKurve(), u0 = uSim(8 * k + 1), u1 = uSim(k < 6 ? 8 * k + 8 : 55), L = (u1 - u0) * cu.getLength(), n = 40, pts = punkte(cu, u0, u1, n);
  var form = function (t) { var e = Math.min(1, Math.min(t, 1 - t) * L / 0.26); return Math.sqrt(Math.max(0, 1 - (1 - e) * (1 - e))); };
  var r = function (R) { return function (t) { return AXON_R + 0.012 + (R - AXON_R - 0.012) * form(t) * (1 + 0.018 * Math.sin(t * L * 30)); }; };
  var b = bauplan(), aS = [], col = [], i;
  var fuell = function (s0, farbe) {
    for (i = s0; i < b.pos.length / 3; i++) { aS.push(texU((u0 + (u1 - u0) * b.t[i] - U0) / (1 - U0) * NSIM - 0.5)); col.push(farbe); }
  };
  if (k) { sweep(b, pts, r(0.43), 32); fuell(0, 1); }
  else {
    var R = [0.262, 0.318, 0.374, 0.43], A = [0.5, 0.82, 1.15, 1.45];   /* Radius und halber Oeffnungswinkel je Lage */
    R.forEach(function (rr, q) {
      var s0 = b.pos.length / 3; sweep(b, pts, r(rr), 28, [A[q], 2 * PI - A[q]]); fuell(s0, q % 2 ? 0.9 : 1);
      [A[q], 2 * PI - A[q]].forEach(function (w) {   /* Schnittflaeche der Lage */
        var v0 = b.pos.length / 3, ri = q ? R[q - 1] : AXON_R + 0.012, j;
        for (j = 0; j <= n; j++) {
          var t = j / n, p = pts[j], tg = pts[Math.min(n, j + 1)].clone().sub(pts[Math.max(0, j - 1)]).normalize(), n1 = v3(0, 0, 1);
          n1.addScaledVector(tg, -n1.dot(tg)).normalize();
          var n2 = tg.clone().cross(n1), dir = n1.multiplyScalar(Math.cos(w)).addScaledVector(n2, Math.sin(w));
          [r(ri)(t), r(rr)(t)].forEach(function (rad) { b.pos.push(p.x + dir.x * rad, p.y + dir.y * rad, p.z + dir.z * rad); b.achs.push(p.x, p.y, p.z); b.t.push(t); });
        }
        for (j = 0; j < n; j++) { var a = v0 + 2 * j; if (w < PI) b.idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else b.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        fuell(v0, q % 2 ? 0.55 : 0.8);
      });
    });
  }
  var g = planGeo(b, { aS: aS }), c = new Float32Array(col.length * 3), f = new THREE.Color(0xF4EFE3).convertSRGBToLinear(), rand = new THREE.Color(0xD2B47E).convertSRGBToLinear(), x = new THREE.Color();
  for (i = 0; i < col.length; i++) { x.copy(rand).lerp(f, sstep(0.45, 1, col[i])); c[i * 3] = x.r; c[i * 3 + 1] = x.g; c[i * 3 + 2] = x.b; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return flecken(g);
}
var SCHNUER = [0, 8, 16, 24, 32, 40, 48, 55];
function ringGeo(q) {   /* Schnuerring am Abschnitt SCHNUER[q]: kurzer dickerer Ring mit Natriumkanal-Punkten */
  var cu = axonKurve(), i = SCHNUER[q], um = U0 + (1 - U0) * (i + 0.5) / NSIM, h = 0.085 / cu.getLength(), b = bauplan(), aS = [], col = [], j, k;
  var pts = punkte(cu, um - h, um + h, 8);
  sweep(b, pts, function (t) { return AXON_R + 0.012 + 0.065 * Math.sin(PI * t); }, 20);
  for (j = 0; j < b.pos.length / 3; j++) { aS.push(texU(i)); col.push(1, 1, 1); }
  var g0 = new THREE.SphereGeometry(0.038, 8, 6), p = g0.attributes.position, idx = g0.index, p0 = cu.getPointAt(um), tg = cu.getTangentAt(um), n1 = v3(0, 0, 1);
  n1.addScaledVector(tg, -n1.dot(tg)).normalize(); var n2 = tg.clone().cross(n1);
  for (k = 0; k < 10; k++) {
    var w = 2 * PI * (k + 0.3) / 10, o = p0.clone().addScaledVector(n1, Math.cos(w) * 0.285).addScaledVector(n2, Math.sin(w) * 0.285).addScaledVector(tg, 0.02 * (k % 2 ? 1 : -1)), v0 = b.pos.length / 3;
    for (j = 0; j < p.count; j++) { b.pos.push(o.x + p.getX(j), o.y + p.getY(j), o.z + p.getZ(j)); b.achs.push(p0.x, p0.y, p0.z); b.t.push(0); aS.push(texU(i)); col.push(0.42, 0.3, 0.14); }
    for (j = 0; j < idx.count; j++) b.idx.push(v0 + idx.getX(j));
  }
  g0.dispose();
  var g = planGeo(b, { aS: aS }); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
  return flecken(g);
}
/* Endknoepfchen: zur Folgezelle hin abgeflachte Blase mit Hals (durchscheinend, innen die Vesikel) */
function knopfGeo(i) {
  var d = v3(KNOPF_D[i][0], KNOPF_D[i][1], KNOPF_D[i][2]).normalize(), g = new THREE.SphereGeometry(KNOPF_R, 36, 28), p = g.attributes.position, k = KNOPF[i], j, v = v3(0, 0, 0);
  for (j = 0; j < p.count; j++) {
    v.set(p.getX(j), p.getY(j), p.getZ(j));
    var a = v.dot(d), quer = v.clone().addScaledVector(d, -a), na = a > 0 ? a * 0.72 : a * 1.15, br = 1 + 0.14 * sstep(-0.1, 0.3, a) - 0.3 * sstep(0.05, KNOPF_R, -a);
    v.copy(quer.multiplyScalar(br)).addScaledVector(d, na);
    p.setXYZ(j, k[0] + v.x, k[1] + v.y, k[2] + v.z);
  }
  g.computeVertexNormals();
  return g;
}
function vesikelLagen() {
  var L = [], i, j;
  for (i = 0; i < 2; i++) for (j = 0; j < 22; j++) {
    var d = v3(KNOPF_D[i][0], KNOPF_D[i][1], KNOPF_D[i][2]).normalize(), q = v3(0, 0, 1); q.addScaledVector(d, -q.dot(d)).normalize();
    var q2 = d.clone().cross(q), a = 2.4 * j, rr = 0.29 * Math.sqrt((j + 0.5) / 22), tief = -0.14 + 0.34 * hash(i * 31 + j * 5);
    var p = v3(KNOPF[i][0], KNOPF[i][1], KNOPF[i][2]).addScaledVector(d, tief).addScaledVector(q, rr * Math.cos(a)).addScaledVector(q2, rr * Math.sin(a));
    L.push(p);
  }
  return L;
}
function spaltGeo(i) {
  var d = v3(KNOPF_D[i][0], KNOPF_D[i][1], KNOPF_D[i][2]).normalize(), g = new THREE.CylinderGeometry(0.42, 0.42, 0.09, 32, 1);
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d)));
  g.translate(KNOPF[i][0] + d.x * 0.36, KNOPF[i][1] + d.y * 0.36, KNOPF[i][2] + d.z * 0.36);
  return g;
}
function kapillarGeo() {
  var cu = kurvePkt(KAP_P), b = bauplan(), n = 120;
  sweep(b, punkte(cu, 0, 1, n), function (t) { return KAP_R * (1 + 0.04 * Math.sin(t * 38)) * (0.55 + 0.45 * sstep(0, 0.05, t) * sstep(0, 0.05, 1 - t)); }, 24);
  return planGeo(b);
}
function blutGeo() {   /* rotes Blutkoerperchen: bikonkave Scheibe (Rotationskoerper) */
  var P = [], i, R = 0.25;
  for (i = 0; i <= 8; i++) { var t = i / 8; P.push(new THREE.Vector2(R * Math.sin(t * PI / 2) + 0.0001, -(0.022 + 0.055 * Math.sin(Math.min(1, t * 1.15) * PI / 2) * (1 - sstep(0.82, 1, t))))); }
  for (i = 8; i >= 0; i--) P.push(new THREE.Vector2(P[i].x, -P[i].y));
  return new THREE.LatheGeometry(P, 18);
}
function kugelGeo(p, r, n, sq) { var g = new THREE.SphereGeometry(r, n || 32, (n || 32) * 3 / 4 | 0); if (sq) g.scale(sq[0], sq[1], sq[2]); g.translate(p[0], p[1], p[2]); return g; }
function mitoGeo() {
  var teile_ = [[[-4.95, 2.28, 0.62], [0.9, 0.5, 0.1]], [[-3.92, 3.3, 0.6], [0.6, -0.75, 0.15]], [[-4.0, 2.3, 0.66], [0.85, 0.5, -0.1]], [[-5.02, 3.3, 0.55], [0.7, 0.7, 0.2]], [[-4.55, 3.62, 0.66], [1, 0.1, 0]]];
  var b = bauplan();
  teile_.forEach(function (m) {
    var d = v3(m[1][0], m[1][1], m[1][2]).normalize(), c = v3(m[0][0], m[0][1], m[0][2]), pts = [], i;
    for (i = 0; i <= 10; i++) pts.push(c.clone().addScaledVector(d, -0.2 + 0.4 * i / 10));
    sweep(b, pts, function (t) { return 0.085 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * t - 1, 4))) + 0.001; }, 12);
  });
  return planGeo(b);
}

/* Materialien: Schluessel -> [Farbe, Optionen fuer Kern.mat, renderOrder, Struktur] */
function matDef() {
  var D = THREE.DoubleSide;
  return {
    dendriten: [0xFFFFFF, { rough: 0.55, coat: 0.25, vc: true }, 1, 'dendriten'],
    zellkoerper: [0xFFFFFF, { rough: 0.55, coat: 0.25, vc: true }, 1, 'zellkoerper'],
    axonhuegel: [0xFFFFFF, { rough: 0.55, coat: 0.25, vc: true }, 1, 'axonhuegel'],
    mito: [0xC9825E, { rough: 0.45, side: D }, 2, 'zellkoerper'],
    zellkern: [0xAC86A4, { rough: 0.4, coat: 0.3 }, 2, 'zellkern'],
    kernkoerper: [0x5E3A5C, { rough: 0.4 }, 2, 'zellkern'],
    axon: [0xFFFFFF, { rough: 0.5, coat: 0.2 }, 1, 'axon'],
    myelin: [0xFFFFFF, { rough: 0.45, coat: 0.35, vc: true, side: D }, 2, 'myelin'],
    schnuerring: [0xFFFFFF, { rough: 0.4, coat: 0.3, vc: true }, 2, 'schnuerring'],
    endknopf: [0xF0D9B2, { rough: 0.3, coat: 0.5, opacity: 0.45, side: D }, 6, 'endknopf'],
    vesikel: [0x5CC08A, { rough: 0.35, coat: 0.4 }, 2, 'endknopf'],
    spalt: [0x8FF0D0, { rough: 0.3, opacity: 0.5, side: D }, 7, 'spalt'],
    folgeneuron: [0xC4B49C, { rough: 0.6, coat: 0.15 }, 1, 'folgeneuron'],
    folgekern: [0x8F7690, { rough: 0.5 }, 1, 'folgeneuron'],
    oligo: [0x6FB5AE, { rough: 0.5, coat: 0.25 }, 1, 'oligo'],
    astro: [0xD2B866, { rough: 0.55, coat: 0.2 }, 1, 'astro'],
    kapillare: [0xD8463C, { rough: 0.25, coat: 0.6, opacity: 0.34, side: D }, 8, 'kapillare'],
    blut: [0xC2241C, { rough: 0.4, coat: 0.3 }, 2, 'kapillare']
  };
}
/* Alle ruhenden Teile: { sid, mat (Schluessel von matDef), name, geo, inst (n, mat) oder null, k (Nummer der Scheide bzw. des Rings) } */
function teile() {
  var L = [], z = zelleGeo(), i;
  var T = function (mat, sid, name, geo, k, inst) { L.push({ sid: sid, mat: mat, name: name, geo: geo, k: k, inst: inst || null }); };
  T('dendriten', 'dendriten', 'Dendriten', z[0]);
  T('zellkoerper', 'zellkoerper', 'Zellkörper', z[1]);
  T('axonhuegel', 'axonhuegel', 'Axonhügel', z[2]);
  T('mito', 'zellkoerper', 'Mitochondrien', mitoGeo());
  T('zellkern', 'zellkern', 'Zellkern', kugelGeo([0, 0, 0], KERN_R, 40));
  T('kernkoerper', 'zellkern', 'Kernkörperchen', kugelGeo([0.14, 0.1, KERN_R - 0.07], 0.14, 20));
  T('axon', 'axon', 'Axon', axonGeo());
  for (i = 0; i < 7; i++) T('myelin', 'myelin', 'Myelinscheide ' + (i + 1), scheide(i), i);
  for (i = 0; i < SCHNUER.length; i++) T('schnuerring', 'schnuerring', 'Ranvier-Schnürring ' + (i + 1), ringGeo(i), i);
  for (i = 0; i < 2; i++) {
    T('endknopf', 'endknopf', 'Endknöpfchen ' + (i + 1), knopfGeo(i), i);
    T('spalt', 'spalt', 'Synaptischer Spalt ' + (i + 1), spaltGeo(i), i);
    T('folgeneuron', 'folgeneuron', 'Folgeneuron ' + (i + 1), folgeGeo(i), i);
    T('folgekern', 'folgeneuron', 'Zellkern des Folgeneurons', kugelGeo([FOLGE[i][0] + 0.05, FOLGE[i][1], FOLGE[i][2] + 0.6], 0.24, 20, [1, 1, 0.55]), i);
  }
  var ves = vesikelLagen(), vm = new Float32Array(ves.length * 16), M = new THREE.Matrix4();
  ves.forEach(function (p, j) { M.makeTranslation(p.x, p.y, p.z); vm.set(M.elements, j * 16); });
  T('vesikel', 'endknopf', 'Vesikel', new THREE.SphereGeometry(0.058, 10, 8), 0, { n: ves.length, mat: vm });
  T('oligo', 'oligo', 'Oligodendrozyt', oligoGeo());
  T('astro', 'astro', 'Astrozyt', astroGeo());
  T('kapillare', 'kapillare', 'Kapillare', kapillarGeo());
  return L;
}
/* Mesh (oder InstancedMesh) aus einem Teil; mt = Material (Kern.mat) */
function teilMesh(t, mt, order) {
  var m;
  if (t.inst) {
    m = new THREE.InstancedMesh(t.geo, mt, t.inst.n);
    m.instanceMatrix.array.set(t.inst.mat); m.instanceMatrix.needsUpdate = true;
    m.frustumCulled = false;
  } else m = new THREE.Mesh(t.geo, mt);
  m.name = t.name; m.renderOrder = order; m.userData.sid = t.sid;
  if (t.mat === 'zellkern' || t.mat === 'kernkoerper') m.position.set(KERN_P[0], KERN_P[1], KERN_P[2]);
  return m;
}
var KAMERA_FOV = 38;                               /* wie die Kamera des Rahmens */
var UEBERSICHT = { ext: [16.2, 12.6], halb: 8.0, ziel: [0.05, 0.05, 0], theta: 0, phi: 1.5 };
function bereichFuer(w, h, toolsOben, toolsUnten, ueben) {
  if (w < 1000 && ueben) return { x0: 0, x1: w, y0: 54, y1: Math.max(150, toolsOben - 14 - 0.20 * h - MESS_H), labW: 78, fit: 14 };   /* Handy beim Üben: die Karte (20 % der Höhe) liegt über Anzeige und Werkzeugleiste */
  if (w < 1000) return { x0: 0, x1: w, y0: 78, y1: Math.max(260, (toolsOben > 100 ? toolsOben : h * 0.6) - 6 - MESS_H), labW: 78, fit: 14 };
  return { x0: 290, x1: w - 22, y0: Math.max(76, Math.ceil(toolsUnten) + 6), y1: h - 132, labW: 142, fit: 70 };   /* Desktop: unten rechts steht die Anzeige */
}
function abstandFuer(ext, r, fov, h) {
  var th = Math.tan(fov * PI / 360);
  var pxcm = Math.min((r.y1 - r.y0) / ext[1], (r.x1 - r.x0 - 2 * r.fit) / ext[0]);
  return h / (2 * th * Math.max(pxcm, 0.5));
}
/* Werkzeugleiste vor dem Aufbau (noch nicht im DOM): Schätzung ihrer Ränder nach gemessener Höhe (WERKZEUG_H, drei Zeilen) */
var WERKZEUG_H = { desktop: 118, handy: 98 };   /* gemessen bei 1280 x 800 und 390 x 844 */
var MESS_H = 58;                                 /* Handy: Hoehe der Anzeige #mess ueber der Werkzeugleiste */
function werkzeugRand(w, h) {
  if (w <= 1000) {
    var u = h - 6 - Math.floor(0.34 * h * 64) / 64;
    return { oben: u - WERKZEUG_H.handy, unten: u };
  }
  return { oben: 18, unten: 18 + WERKZEUG_H.desktop };
}
/* Startansicht bei Fenstergröße w x h: Kamera (Blickpunkt in Modell-Koordinaten) und View-Offset (Pixel) */
organ.start = function (w, h) {
  var t = werkzeugRand(w, h), r = bereichFuer(w, h, t.oben, t.unten);
  return { theta: UEBERSICHT.theta, phi: UEBERSICHT.phi, dist: abstandFuer(UEBERSICHT.ext, r, KAMERA_FOV, h), target: UEBERSICHT.ziel.slice(),
    versatz: [w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2] };
};
/* Lage der zufuehrenden Synapsen E1-E3, H1, H2 (reine Daten; auch fuer die Kamerafahrt aus dem Gehirn) */
function synapsen() {
  var D = dendriten(), SO = v3(SOMA[0], SOMA[1], SOMA[2]), huDir = v3(HU1[0], HU1[1], HU1[2]).sub(SO).normalize(), huP = v3(-3.35, 2.25, 0.55), Y = v3(0, 1, 0);
  var bahn = function (vorne, d0) {   /* ueber die Oberflaeche des Zellkoerpers bis zum Axonhuegel */
    var i, q = new THREE.Quaternion().setFromUnitVectors(d0, huDir), eins = new THREE.Quaternion();
    for (i = 0; i <= 5; i++) { var d = d0.clone().applyQuaternion(eins.clone().slerp(q, i / 5)); d.z = d.z * 0.7 + 0.35; d.normalize(); vorne.push(SO.clone().addScaledVector(d, 1.22)); }
    vorne.push(huP.clone());
    return vorne;
  };
  var def = [{ id: 'E1', t: 'e', k: 0, i: 4, n: [-0.9, 0.2, 0.25] }, { id: 'E2', t: 'e', k: 2, i: 4, n: [-0.1, 1, 0.3] }, { id: 'E3', t: 'e', k: 3, i: 4, n: [-0.85, 0.45, 0.3] },
    { id: 'H1', t: 'h', d: [0.45, 0.85, 0.3], n: [0.5, 0.85, 0.2] }, { id: 'H2', t: 'h', d: [0.05, -0.9, 0.45], n: [0.15, -1, 0.3] }];
  return def.map(function (d) {
    var n = v3(d.n[0], d.n[1], d.n[2]).normalize(), p, weg;
    if (d.t === 'e') {
      var pf = D.pfade[d.k], basis = pf[d.i];
      var tg = pf[d.i + 1] ? pf[d.i + 1].clone().sub(pf[d.i - 1]).normalize() : pf[d.i].clone().sub(pf[d.i - 1]).normalize();
      n.addScaledVector(tg, -n.dot(tg)).normalize();
      p = basis.clone().addScaledVector(n, 0.34);
      var rueck = [basis.clone()], j; for (j = d.i - 1; j >= 1; j--) rueck.push(pf[j].clone());
      weg = bahn(rueck, pf[1].clone().sub(SO).normalize());
    } else {
      var dd = v3(d.d[0], d.d[1], d.d[2]).normalize();
      p = SO.clone().addScaledVector(dd, 1.34);
      weg = bahn([], dd);
    }
    var seite = n.clone().cross(v3(0, 0, 1)).normalize();
    var a = p.clone().addScaledVector(n, 1.05).addScaledVector(seite, 0.45), m = p.clone().addScaledVector(n, 0.55).addScaledVector(seite, 0.08);
    var cu = new THREE.CatmullRomCurve3([a, m, p.clone().addScaledVector(n, 0.12)]);
    var b = sweep(bauplan(), cu.getPoints(20), function (t) { return 0.028 + 0.052 * t * t; }, 10);
    return { id: d.id, t: d.t, p: p, n: n, seite: seite, cu: cu, weg: weg, faserGeo: planGeo(b), farbe: d.t === 'e' ? 0x2E8B57 : 0x7D4FA8, faserFarbe: d.t === 'e' ? 0x9CC9A8 : 0xB8A0CE,
      mass: d.t === 'e' ? v3(0.2, 0.19, 0.2) : v3(0.3, 0.14, 0.3) };
  });
}
/* Lage der roten Blutkoerperchen zur Zeit t in die InstancedMesh im */
function blutSetzen(im, kap, t) {
  var M = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), a = new THREE.Vector3(), Y = v3(0, 1, 0), i;
  for (i = 0; i < im.count; i++) {
    var u = (i / im.count + t * 0.035) % 1, h1 = hash(i * 2 + 1), h2 = hash(i * 2 + 2);
    var p0 = kap.getPointAt(u), tg = kap.getTangentAt(u), sr = 0.9 * sstep(0, 0.04, u) * (1 - sstep(0.96, 1, u));
    q.setFromUnitVectors(Y, tg); q2.setFromAxisAngle(a.set(1, 0, 0), (h1 - 0.5) * 2.2); q.multiply(q2);
    q2.setFromAxisAngle(a.set(0, 0, 1), (h2 - 0.5) * 2.2); q.multiply(q2);
    p0.y += (h1 - 0.5) * 0.26; p0.z += (h2 - 0.5) * 0.26;
    M.compose(p0, q, a.set(sr, sr, sr)); im.setMatrixAt(i, M);
  }
  im.instanceMatrix.needsUpdate = true;
}
/* bewegte Teile im ersten Bild (nicht in teile(): das Neuron baut sie selbst): Synapsenknoepfe mit Fasern und Blutkoerperchen */
function zusatz() {
  var L = [], gKn = new THREE.SphereGeometry(1, 20, 14);
  synapsen().forEach(function (d) {
    L.push({ farbe: d.farbe, opt: { rough: 0.35, coat: 0.4 }, order: 1, glut: 0.25, mesh: function (mt) {
      var m = new THREE.Mesh(gKn, mt); m.position.copy(d.p); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.n); m.scale.copy(d.mass); return m; } });
    L.push({ farbe: d.faserFarbe, opt: { rough: 0.6 }, order: 1, mesh: function (mt) { return new THREE.Mesh(d.faserGeo, mt); } });
  });
  var def = matDef().blut;
  L.push({ farbe: def[0], opt: def[1], order: def[2], mesh: function (mt) {
    mt.emissive.copy(Kern.srgb(0x5A0E0A)).multiplyScalar(0.5);
    var m = new THREE.InstancedMesh(blutGeo(), mt, 30); m.frustumCulled = false; blutSetzen(m, kurvePkt(KAP_P), 0); return m; } });
  return L;
}
organ.form = { matDef: matDef, teile: teile, teilMesh: teilMesh, zusatz: zusatz, ruhe: 0xA9CFE0 };   /* auch fuer die Kamerafahrt aus dem Gehirn (gehirn.js, 13b) */

/* =====================================================================
   Simulation (Jörns Rechnung aus neuron-reizleitung.html, ohne three.js): 56 Abschnitte des Axons, Synapsen E1-E3 und H1, H2, Axonhügel, Protokoll am Folgeneuron.
   Formeln und Zahlen unveraendert; Abweichungen: kein Math.random (Ausfall ueber einen Zaehler je Abschnitt, Startwert 0.5), Methylprednisolon (S.methyl) senkt die
   Ausfallrate auf 0.4, Schlaganfall (S.zustand > 0) stoppt Reize und Axonhuegel und beendet laufende Signale als "ausgefallen". Zeit: feste Schritte von DT Sekunden.
   Reiter Ionen und Stoffe schalten S.na, S.k, S.pump, S.la, S.btx; das Schema (neuron-schema.js) liest nur mit.
   ===================================================================== */
var DT = 0.01;
var TEMPI = [0.2, 0.35, 0.6, 1, 1.5];
var LVL = ['sehr schwach', 'schwach', 'mittel', 'stark', 'sehr stark'];
var TAKTL = ['sehr selten', 'selten', 'mittel', 'häufig', 'sehr häufig'];
var PERIOD = [2.6, 1.7, 1.15, 0.8, 0.55];
var N = 56;
var NODES = [0, 8, 16, 24, 32, 40, 48, 55], NODESET = new Set(NODES);
var MSPAT = [[0, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0], [0, 2, 0, 0, 0, 1, 0], [0, 2, 1, 2, 0, 2, 0]];
var ZERO = MSPAT[0];
var LA0 = 27, LA1 = 37;
var PULSE = 0.35, PSPD = 0.16;
var REST = [169, 207, 224], EXC = [240, 150, 60], HYP = [112, 150, 198], MID = [246, 226, 170];
var clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
var ease = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
var lerp = function (a, b, t) { return a + (b - a) * t; };
function mischen(c1, c2, t) { return [Math.round(lerp(c1[0], c2[0], t)), Math.round(lerp(c1[1], c2[1], t)), Math.round(lerp(c1[2], c2[2], t))]; }
function colU(u) {
  if (u >= 0) { var t = Math.round(clamp(u / 0.8, 0, 1) * 20) / 20; return t < 0.5 ? mischen(REST, MID, t * 2) : mischen(MID, EXC, (t - 0.5) * 2); }
  return mischen(REST, HYP, Math.round(clamp(-u / 0.2, 0, 1) * 20) / 20);
}
function gaugeY(v) { return 130 - (clamp(v, -0.5, 1.5) + 0.5) / 2 * 90; }
function inOf(i) { return NODESET.has(i) ? -1 : Math.floor((i - 1) / 8); }
function inStart(k) { return 8 * k + 1; }
function compDelay(j, my, dmg) { if (!my) return 0.07; if (NODESET.has(j)) return 0.09; var d = dmg[inOf(j)]; return d === 0 ? 0.006 : (d === 1 ? 0.03 : 0.09); }
function isPassive(j, my, dmg) { if (!my || NODESET.has(j)) return false; return dmg[inOf(j)] < 2; }

function simulation(S) {
  var sim = { T: 0, G: 1, Vh: 0, btxL: 0, sid: 0, nextVolley: 0.2, termT: -99, synOutT: -99, folgeT: -99, comp: [], events: [], launch: {}, proto: [], nodeFlash: {}, fizz: [], protoNr: 0, z: [] };
  sim.SYN = [{ id: 'E1', t: 'e', off: 0 }, { id: 'E2', t: 'e', off: 0.02 }, { id: 'E3', t: 'e', off: 0.04 }, { id: 'H1', t: 'h', off: 0.01 }, { id: 'H2', t: 'h', off: 0.03 }];
  var i;
  for (i = 0; i < N; i++) sim.comp.push({ last: -99, id: -1, pendT: Infinity, pendId: -1, passive: false, thin: false });
  var dmgNow = function () { return S.myelin ? MSPAT[S.ms] : ZERO; };
  var blockProb = function (j, my, dmg) {
    if (!my) return 0; var k = inOf(j); if (k < 0 || j !== inStart(k)) return 0; var d = dmg[k], p = 0;
    if (d === 1) p = 0.1; if (d === 2) p = 0.33 + 0.05 * (S.takt - 1);
    return S.methyl ? p * 0.4 : p;
  };
  var durs = function () { return S.k ? { d1: 0.1, d2: 0.3, d3: 0.55 } : { d1: 0.1, d2: 1.4, d3: 1.7 }; };
  var apU = function (s) {
    var d = durs(); if (s < 0 || s >= d.d3) return 0; if (s < d.d1) return 0.25 + 0.75 * ease(s / d.d1);
    if (S.k) { if (s < d.d2) return 1 - 1.2 * ease((s - d.d1) / (d.d2 - d.d1)); return -0.2 * (1 - ease((s - d.d2) / (d.d3 - d.d2))); }
    if (s < 0.9) return 1 - 0.15 * ((s - d.d1) / 0.8); if (s < d.d2) return 0.85 - 0.85 * ease((s - 0.9) / (d.d2 - 0.9)); return 0;
  };
  var amp = function (u) { return u > 0.25 ? 0.25 + (u - 0.25) * (0.55 + 0.45 * sim.G) : u; };
  var wE = function () { return 0.22 + 0.08 * (S.strength - 1); };
  var canActive = function () { return S.na && sim.btxL < 0.2 && sim.G >= 0.3; };
  var setProto = function (id, stt) { for (var j = 0; j < sim.proto.length; j++) { var p = sim.proto[j]; if (p.id === id) { if (p.st === 'pend') { p.st = stt; sim.protoNr++; } return; } } };
  var fail = function (id, j) { setProto(id, 'fail'); delete sim.launch[id]; sim.fizz.push({ j: j, t: sim.T }); if (sim.fizz.length > 6) sim.fizz.shift(); };
  var expected = function () { var s = 0, j; for (j = 1; j < N; j++) s += compDelay(j, S.myelin, ZERO); return s + 0.32; };
  var arrived = function (id) { if (sim.launch[id] == null) return; var lat = sim.T - sim.launch[id]; setProto(id, lat > expected() * 1.25 + 0.05 ? 'late' : 'ok'); delete sim.launch[id]; };
  var arriveTerminal = function (t, id) {
    sim.termT = t; sim.synOutT = t + 0.12;
    sim.events.push({ t: t + 0.32, id: id, f: function () { sim.folgeT = sim.T; arrived(id); } });
  };
  var fire = function (i, t, id, passive, thin) {
    var c = sim.comp[i]; c.last = t; c.id = id; c.passive = !!passive; c.thin = !!thin;
    if (!passive && NODESET.has(i) && S.myelin) sim.nodeFlash[i] = t;
    if (i === N - 1) { arriveTerminal(t, id); return; }
    var j = i + 1, dmg = dmgNow();
    if (S.la && j >= LA0 && j <= LA1 && !isPassive(j, S.myelin, dmg)) { fail(id, j); return; }
    var p = blockProb(j, S.myelin, dmg);
    if (p > 0) { sim.z[j] = (sim.z[j] === undefined ? 0.5 : sim.z[j]) + p; if (sim.z[j] >= 1) { sim.z[j] -= 1; fail(id, j); return; } }
    sim.comp[j].pendT = t + compDelay(j, S.myelin, dmg); sim.comp[j].pendId = id;
  };
  var fireHillock = function () {
    var id = ++sim.sid; sim.launch[id] = sim.T; sim.proto.push({ id: id, st: 'pend' }); if (sim.proto.length > 12) sim.proto.shift(); sim.protoNr++;
    sim.G -= S.pump ? 0.02 : 0.06; sim.Vh = 0; fire(0, sim.T, id, false, false);
  };
  sim.sendVolley = function () { sim.SYN.forEach(function (s) { if (S.syn[s.id]) s.startAt = sim.T + s.off; }); };
  sim.reset = function () {
    sim.T = 0; sim.G = 1; sim.Vh = 0; sim.btxL = 0; sim.nextVolley = 0.2; sim.termT = -99; sim.synOutT = -99; sim.folgeT = -99; sim.events = []; sim.proto = []; sim.launch = {}; sim.sid = 0; sim.z = [];
    sim.comp.forEach(function (c) { c.last = -99; c.id = -1; c.pendT = Infinity; c.pendId = -1; c.passive = false; c.thin = false; });
    sim.SYN.forEach(function (s) { s.startAt = Infinity; s.pulseT = -1; s.flashT = -99; s.pspT = -1; });
    sim.nodeFlash = {}; sim.fizz = []; sim.protoNr++;
  };
  /* Schlaganfall: alles, was unterwegs ist, endet als "ausgefallen" */
  sim.verstummen = function () {
    Object.keys(sim.launch).forEach(function (id) { setProto(+id, 'fail'); });
    sim.launch = {}; sim.events = [];
    sim.comp.forEach(function (c) { c.pendT = Infinity; c.pendId = -1; });
    sim.SYN.forEach(function (s) { s.startAt = Infinity; s.pulseT = -1; s.pspT = -1; });
    sim.Vh = 0;
  };
  sim.step = function (dt) {
    sim.T += dt;
    var T = sim.T;
    sim.G += S.pump ? 0.12 * dt : -0.004 * dt;
    sim.btxL = S.btx ? Math.min(1, sim.btxL + dt * 1.2) : Math.max(0, sim.btxL - dt * 0.6);
    if (sim.btxL > 0) sim.G -= 0.25 * sim.btxL * dt;
    sim.G = clamp(sim.G, 0, 1);
    if (S.dauer && !S.zustand && T >= sim.nextVolley) { sim.sendVolley(); sim.nextVolley = T + PERIOD[S.takt - 1]; }
    sim.SYN.forEach(function (s) {
      if (T >= s.startAt) { s.pulseT = s.startAt; s.startAt = Infinity; }
      if (s.pulseT >= 0 && T - s.pulseT >= PULSE) { var ta = s.pulseT + PULSE; s.pulseT = -1; s.flashT = ta; s.pspT = ta; }
      if (s.pspT >= 0 && T - s.pspT >= PSPD) { s.pspT = -1; sim.Vh += s.t === 'e' ? wE() : -0.4; }
    });
    sim.Vh += (0 - sim.Vh) * (1 - Math.exp(-dt / 0.5)); sim.Vh = clamp(sim.Vh, -1, 1.6);
    if (sim.Vh >= 1 && !S.zustand && T - sim.comp[0].last >= durs().d3 && canActive()) fireHillock();
    var dmg = dmgNow(), d3 = durs().d3, i;
    for (i = 1; i < N; i++) {
      var c = sim.comp[i];
      if (c.pendT <= T) {
        var t = c.pendT, id = c.pendId; c.pendT = Infinity;
        var passive = isPassive(i, S.myelin, dmg), thin = passive && dmg[inOf(i)] === 1;
        if (!passive && (!S.na || sim.btxL > 0.2 || sim.G < 0.3 || t - c.last < d3)) { fail(id, i); continue; }
        fire(i, t, id, passive, thin);
      }
    }
    if (sim.events.length) { var due = sim.events.filter(function (e) { return e.t <= sim.T; }); if (due.length) { sim.events = sim.events.filter(function (e) { return e.t > sim.T; }); due.forEach(function (e) { e.f(); }); } }
  };
  /* Spannung am Axonhuegel fuer die Anzeige (die Rechnung setzt Vh beim Ausloesen sofort auf 0): ankommende Wellen heben oder senken sie allmaehlich; nach dem Ausloesen
     Aktionspotenzial ueber die Schwelle (1), kurze Hyperpolarisation, zurueck zur Ruhe */
  sim.spannung = function () {
    var d = durs(), s = sim.T - sim.comp[0].last, v = sim.Vh;
    if (s >= 0 && s < d.d3) return s < d.d1 ? 1 + 0.5 * ease(s / d.d1) : (s < d.d2 ? 1.5 - 1.75 * ease((s - d.d1) / (d.d2 - d.d1)) : -0.25 * (1 - ease((s - d.d2) / (d.d3 - d.d2))));
    if (S.zustand) return v;
    sim.SYN.forEach(function (y) { if (y.pspT >= 0) v += (y.t === 'e' ? wE() : -0.4) * ease((sim.T - y.pspT) / PSPD); });
    return clamp(sim.Vh >= 1 ? v : Math.min(v, 0.96), -0.5, 1.5);   /* ueber die Schwelle geht die Anzeige erst, wenn sie in der Rechnung erreicht ist */
  };
  sim.compU = function (i) {
    var c = sim.comp[i], s = sim.T - c.last, u;
    if (c.passive) u = (s >= 0 && s < 0.6) ? 0.55 * Math.exp(-s / 0.12) * (c.thin ? 0.7 : 1) : 0;
    else u = amp(apU(s));
    if (i === 0 && !(s >= 0 && s < durs().d3)) u = clamp(sim.Vh * 0.25, -0.3, 0.4);
    if (sim.btxL > 0.01) u = Math.max(u, sim.btxL * 0.55);
    return u;
  };
  /* fuer das Schema: Phase des Aktionspotenzials, Laufzeiten, Muster der MS-Stufen, Farbe der Spannung */
  sim.durs = durs; sim.N = N;
  sim.phase = function (s) { var d = durs(); if (s < 0 || s >= d.d3) return 0; if (s < d.d1) return 1; if (S.k) return s < d.d2 ? 2 : 3; return s < 0.9 ? 1 : (s < d.d2 ? 2 : 0); };
  sim.schaden = function (k) { return dmgNow()[k]; };
  sim.muster = function (stufe) { return MSPAT[stufe]; };
  sim.lauf = function (j, my, stufe) { return compDelay(j, my, MSPAT[stufe]); };
  sim.istRing = function (j) { return NODESET.has(j); };
  sim.farbe = function (u) { return 'rgb(' + colU(u).join(',') + ')'; };
  sim.weg = function (j) { var dmg = dmgNow(); return compDelay(j, S.myelin, dmg); };   /* Laufzeit bis zum Abschnitt j (fuer den Signalpunkt) */
  sim.reset();
  return sim;
}

/* =====================================================================
   1. Krankheitsbilder und Medikamente: Daten (Kern.Szenarien.daten.neuron, core/szenarien.js; neue Karten: neuron-daten.js)
   ===================================================================== */
var SZ_EINLEITUNG = { disease: 'Wähle ein Krankheitsbild – an der Nervenzelle oder im Schema siehst du, was sich verändert.',
  drug: 'Wähle ein Medikament – im Schema siehst du, wo es wirkt.' };
var SZ_AUS = 'Krankheitsbild oder Medikament ausschalten';
var MS_SZ = ['ms', 'methylpred', 'ocrelizumab'];
var ZUSTAENDE = ['gesund', 'bedroht (Penumbra)', 'abgestorben (Infarktkern)'];
var SATZ_NICHT_BETROFFEN = 'Der Schlaganfall im Gehirn betrifft diese Stelle nicht. Die Nervenzelle arbeitet normal.';

function aufbauen(umg) {
var canvas = umg.canvas, renderer = umg.renderer, scene = umg.szene, camera = umg.kamera, envTex = umg.envTex;
umg.bereich.innerHTML = MARKUP;

var abgebaut = false;
var $ = function (id) { return document.getElementById(id); };
var V = v3;
var setLoad = function (f, t) { $('bootBar').style.width = Math.round(f * 100) + '%'; if (t) $('bootSt').textContent = t; return new Promise(function (r) { setTimeout(r, 0); }); };

var S = { syn: { E1: true, E2: true, E3: true, H1: false, H2: false }, strength: 3, takt: 2, dauer: true, na: true, k: true, pump: true, myelin: true, ms: 0, la: false, btx: false, methyl: false, zustand: 0 };
var sim = simulation(S);

/* =====================================================================
   2. Strukturen, Materialien (jede Struktur hat ihr eigenes Material; Scheiden und Ringe je eines, damit sie sich einzeln aendern koennen)
   ===================================================================== */
var STRUCT = {}, ORDER = [];
STRUKTUREN.forEach(function (d) { d.meshes = []; STRUCT[d.id] = d; ORDER.push(d); });
var srgb = Kern.srgb;
var GLAS = { dendriten: 0.46, zellkoerper: 0.4, axonhuegel: 0.4, myelin: 0.24, folgeneuron: 0.46, endknopf: 0.25, mito: 0.7 };
var DEF = matDef(), MAT = {}, ALLE_MAT = [];
var TX = new THREE.DataTexture(new Uint8Array(TEXB * 4), TEXB, 1, THREE.RGBAFormat);
TX.minFilter = TX.magFilter = THREE.LinearFilter; TX.generateMipmaps = false; TX.needsUpdate = true;
var U = {
  tx: { value: TX }, grau: { value: 0 }, blass: { value: 0 }, schwell: { value: 0 }, perl: { value: 0 }, zerfall: { value: 0 },
  wp: { value: [0, 1, 2, 3, 4].map(function () { return new THREE.Vector4(0, 0, 0, 0); }) },
  wc: { value: [0x2E8B57, 0x2E8B57, 0x2E8B57, 0x7D4FA8, 0x7D4FA8].map(function (c) { return srgb(c); }) }
};
function mat(key) {   /* neues Material nach matDef; Scheiden und Ringe bekommen je Stueck eines */
  var d = DEF[key], o = {}, k;
  for (k in d[1]) o[k] = d[1][k];
  var m = Kern.mat(d[0], o, envTex); m.name = d[3]; m.userData.key = key;
  if (key === 'spalt' || key === 'kapillare' || key === 'endknopf') m.userData.dicht = true;
  if (key === 'spalt') { m.emissive.copy(srgb(0x2FA58A)).multiplyScalar(0.55); m.userData.baseEmissive = m.emissive.clone(); }
  ALLE_MAT.push(m);
  return m;
}
/* Zellkoerper, Dendriten, Axonhuegel, Mitochondrien: Anschwellen und Perlschnur beim Untergang, grau bzw. blass, Wellen von den Synapsen; der Axonhuegel geht in die Farbe des Axons ueber */
function zellShader(m, art) {
  m.onBeforeCompile = function (sh) {
    sh.uniforms.uTx = U.tx; sh.uniforms.uGrau = U.grau; sh.uniforms.uBlass = U.blass; sh.uniforms.uSchwell = U.schwell; sh.uniforms.uPerl = U.perl; sh.uniforms.uW = U.wp; sh.uniforms.uWc = U.wc;
    var vs = 'uniform float uSchwell; uniform float uPerl;\nvarying vec3 vWp; varying float vB;\n' + (art === 'mito' ? '' : 'attribute float aR; attribute float aD; attribute float aB;\n');
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + vs).replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
      (art === 'mito' ? 'vB = 0.0;' : ['vB = aB;', 'float zPerl = sin( aD * 10.5 );',
        'float zZ = step( 0.6, aR );   /* aR >= 0.6: Zellkoerper (1 + Radius; im Fenster 1, damit der Kern sichtbar bleibt) */', 'transformed += normal * ( 0.12 * uSchwell * mix( aR, aR - 1.0, zZ ) * ( 1.0 - step( 0.9, aB ) ) - uPerl * step( aR, 0.6 ) * aR * ( 0.62 * smoothstep( -0.1, 0.9, zPerl ) - 0.35 * smoothstep( 0.2, 1.0, -zPerl ) ) );'].join('\n')) +
      '\nvWp = transformed;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uTx; uniform float uGrau; uniform float uBlass; uniform vec4 uW[5]; uniform vec3 uWc[5];\nvarying vec3 vWp; varying float vB;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n' +
        (art === 'huegel' ? 'vec4 zTx = texture2D( uTx, vec2( ' + texU(0).toFixed(5) + ', 0.5 ) );\ndiffuseColor.rgb = mix( diffuseColor.rgb, pow( zTx.rgb, vec3( 2.2 ) ), smoothstep( 0.0, 0.85, vB ) );\n' : '') +
        'diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.62, 0.62, 0.6 ), 0.32 * uBlass );\ndiffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.17, 0.17, 0.18 ) * ( 0.6 + 0.6 * diffuseColor.g ), 0.92 * uGrau );')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfor ( int i = 0; i < 5; i ++ ) totalEmissiveRadiance += uWc[ i ] * ( 0.95 * uW[ i ].w * ( 1.0 - smoothstep( 0.18, 0.62, distance( vWp, uW[ i ].xyz ) ) ) );');
  };
  m.customProgramCacheKey = function () { return 'neuron-zelle-' + art; };
}
/* Axon, Scheiden, Schnuerringe: Farbe bzw. Leuchten aus der Textur (56 Abschnitte, weich), Aufloesen ueber Flecken */
function kabelShader(m, art, eig) {
  m.onBeforeCompile = function (sh) {
    sh.uniforms.uTx = U.tx; sh.uniforms.uWeg = eig.weg; sh.uniforms.uRad = eig.rad; sh.uniforms.uBlitz = eig.blitz || { value: 0 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uRad;\nattribute float aS; attribute float aFk; attribute vec3 aAx;\nvarying float vS; varying float vFk;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = aAx + ( transformed - aAx ) * uRad;\nvS = aS; vFk = aFk;');
    var farbe = art === 'myelin' ? '' : (art === 'axon' ? 'diffuseColor.rgb = pow( zTx.rgb, vec3( 2.2 ) );' :
      'diffuseColor.rgb *= mix( pow( zTx.rgb, vec3( 2.2 ) ) * 0.95 + vec3( 0.12, 0.08, 0.0 ), vec3( 0.93, 0.56, 0.01 ), uBlitz );');
    var glut = art === 'myelin' ? 'totalEmissiveRadiance += vec3( 0.87, 0.3, 0.03 ) * ( 0.75 * zTx.a * zTx.a );' :
      (art === 'axon' ? 'totalEmissiveRadiance += diffuseColor.rgb * ( 0.12 + 0.5 * zTx.a );' : 'totalEmissiveRadiance += diffuseColor.rgb * ( 0.12 + 0.3 * zTx.a ) + vec3( 0.9, 0.55, 0.02 ) * uBlitz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uTx; uniform float uWeg; uniform float uBlitz;\nvarying float vS; varying float vFk;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif ( vFk < uWeg ) discard;\nvec4 zTx = texture2D( uTx, vec2( vS, 0.5 ) );\n' + farbe)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + glut);
  };
  m.customProgramCacheKey = function () { return 'neuron-kabel-' + art; };
}
var root = new THREE.Group(); root.name = 'Nervenzelle'; scene.add(root);
var SCHEIDEN = [], RINGE = [], SPALT_M = [], KERNE = [], FOLGE_MAT = null, AXON_U = { weg: { value: 0 }, rad: { value: 1 } };
var tris = { gesamt: 0 };
var anz = function (g) { return g.index ? g.index.count / 3 : g.attributes.position.count / 3; };
function teilEinbauen(t) {
  var key = t.mat, m;
  if (key === 'myelin') {
    m = mat(key); var e = { weg: { value: 0 }, rad: { value: 1 }, thin: 0, gone: 0 }; kabelShader(m, 'myelin', e); SCHEIDEN[t.k] = e; e.mat = m;
  } else if (key === 'schnuerring') {
    m = mat(key); var r = { weg: AXON_U.weg, rad: AXON_U.rad, blitz: { value: 0 } }; kabelShader(m, 'ring', r); RINGE[t.k] = r; r.mat = m;
  } else {
    if (!MAT[key]) {
      MAT[key] = mat(key);
      if (key === 'dendriten' || key === 'zellkoerper') zellShader(MAT[key], 'zelle');
      if (key === 'axonhuegel') zellShader(MAT[key], 'huegel');
      if (key === 'mito') zellShader(MAT[key], 'mito');
      if (key === 'axon') kabelShader(MAT[key], 'axon', AXON_U);
    }
    m = MAT[key];
  }
  var me = teilMesh(t, m, DEF[key][2]);
  me.userData.key = key; me.userData.k = t.k;
  if (key === 'myelin') SCHEIDEN[t.k].mesh = me;
  if (key === 'zellkern' || key === 'kernkoerper') KERNE.push(me);
  STRUCT[t.sid].meshes.push(me); root.add(me);
  tris.gesamt += anz(t.geo) * (t.inst ? t.inst.n : 1);
}

/* Aufbau (asynchron mit Ladebalken; nach jedem await prueft abgebaut) */
async function bauen() {
  await setLoad(0.15, 'Neuron'); if (abgebaut) return;
  var liste = teile(), i;
  await setLoad(0.75); if (abgebaut) return;
  for (i = 0; i < liste.length; i++) teilEinbauen(liste[i]);
  FOLGE_MAT = MAT.folgeneuron;
  zubehoer();
  ankerBerechnen();
  await setLoad(0.9);
}

/* =====================================================================
   3. Zustand, Bedienung
   ===================================================================== */
var enabled = {}, selected = null, showLabels = true, seeThrough = false, lv = 0, umgebung = true;
var quiz = null, quizT = null;   /* Ueben "Strukturen finden": { n, ok, target, last, wait, vor, auto } */
var wege = null, wegeT = null;   /* Ueben "Wege verfolgen" */
var autoGehe = false;
var CHK = {};                    /* Ueben "Verstanden?": Stand je Frage */
ORDER.forEach(function (s) { enabled[s.id] = true; });

function sichtbar(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function weichMat(o) { return o.material.transparent && !o.material.userData.dicht; }
function applyVisibility() {
  ORDER.forEach(function (s) {
    s.meshes.forEach(function (m) { m.visible = !!enabled[s.id] && !(m.userData.key === 'myelin' && SCHEIDEN[m.userData.k].gone > 0.998); });
  });
  if (ZUB.gruppeUmg) ZUB.gruppeUmg.visible = enabled.kapillare;
  lv++;
}
function stelleMat(m, transparent, opacity) {
  var neu = m.transparent !== transparent;
  m.transparent = transparent; m.opacity = opacity; m.depthWrite = !transparent;
  if (neu) m.needsUpdate = true;
}
function applyLook() {
  ALLE_MAT.forEach(function (m) {
    var key = m.userData.key, d = DEF[key][1].opacity;
    if (GLAS[key] === undefined) return;
    var glas = seeThrough ? Math.min(GLAS[key], d === undefined ? 1 : d) : (d === undefined ? 1 : d);
    stelleMat(m, glas < 1, glas);
  });
}
var brass = srgb(0xE0A94A);
function emissiv(id, k) {   /* Grundleuchten plus Hervorheben (k) */
  STRUCT[id].meshes.forEach(function (m) {
    var mt = m.material;
    if (mt.emissive) mt.emissive.copy(mt.userData.baseEmissive || new THREE.Color(0, 0, 0)).add(brass.clone().multiplyScalar(k));
  });
}
function setSelected(id) {
  if (id && (quiz || wege)) id = null;
  selected = id;
  ORDER.forEach(function (s) {
    emissiv(s.id, s.id === id ? 0.28 : 0);
    var row = $('row-' + s.id);
    if (row) row.classList.toggle('sel', s.id === id);
  });
  lv++;
  var box = $('info');
  if (!id) { box.classList.remove('show'); kartenLage(); return; }
  if (!quiz && !wege) closeCard();
  var s = STRUCT[id];
  $('iLat').textContent = s.lat;
  $('iDe').textContent = s.de;
  $('iTx').textContent = s.txt;
  var dl = $('iDl'); dl.innerHTML = '';
  s.facts.forEach(function (f) {
    if (f[0]) { var dt = document.createElement('dt'); dt.textContent = f[0]; dl.appendChild(dt); }
    var dd = document.createElement('dd'); dd.textContent = f[1];
    if (!f[0]) dd.className = 'voll';
    dl.appendChild(dd);
  });
  box.classList.add('show');
  kartenLage();
}
function ebene(sid, an) {
  enabled[sid] = an;
  var row = $('row-' + sid); if (row) row.classList.toggle('off', !an);
  applyVisibility();
}
function umgebungSetzen(an) {
  umgebung = an;
  $('bUmg').classList.toggle('on', an); $('bUmg').setAttribute('aria-pressed', an ? 'true' : 'false');
  ['oligo', 'astro', 'kapillare'].forEach(function (sid) { ebene(sid, an); });
}
function waehleListe(id) {
  if (quiz || wege) return;
  if (schemaAn() && window.innerWidth <= 1000) SCH.zu();
  setSelected(id);
}

/* ---------- Myelin, MS, Krankheitsbilder ---------- */
/* Gruppen der Listen: kind bekommt die Gruppe angehaengt, damit Kern.Szenarien jede Gruppe einzeln auflistet */
var TEXTE = Kern.Formen.neuron;
var GRUPPEN = [['zelle', 'Nervenzelle'], ['psyche', 'Psyche'], ['sucht', 'Sucht und Aufmerksamkeit'], ['demenz', 'Demenz'], ['schmerz', 'Schmerz']];
var SZ_DATEN = Kern.Szenarien.daten.neuron.concat(TEXTE.szenarien).map(function (s) { return Object.assign({}, s, { art: s.kind, kind: s.kind + '-' + (s.gruppe || 'zelle') }); });
var SCH = null;   /* Schema (Kern.formLaden('neuronschema')), erst am Ende des Aufbaus */
var szVor = null;
var SZ = Kern.Szenarien({
  daten: SZ_DATEN, karte: 'kcard', dauer: 1.2, ausTitel: SZ_AUS,
  beimWechsel: function (id) {
    var vor = szVor; szVor = id || null;
    S.methyl = id === 'methylpred';
    if (vor === 'schlaganfall' && id !== 'schlaganfall') setZustand(0);
    if (MS_SZ.indexOf(vor) >= 0 && MS_SZ.indexOf(id) < 0) msStufe(0);
    if (id === 'ms') { if (!S.ms) msStufe(2); else msStufe(S.ms); }
    if (id === 'methylpred') msStufe(2);
    if (id === 'ocrelizumab') msStufe(1);
    if (id === 'schlaganfall') { msStufe(0); zustandKnoepfe(); setZustand(1); }
    if (id) {
      hilfeZeile(id);
      if (quiz) quizEnd();
      if (wege) wegeEnd();
      setSelected(null); closeCard();
      if (window.innerWidth <= 1000) szWeichen();      /* Handy: die Karte beginnt eingeklappt (Titelzeile) */
    }
    kartenLage();
    bedienungZeigen();
    if (SCH) { var sc = SZ_DATEN.filter(function (s) { return s.id === id; })[0]; SCH.szenario(sc ? Object.assign({}, sc, { kind: sc.art }) : null); }
  },
  beimEinklappen: function () {
    if (SZ.offen) { if (quiz) quizEnd(); if (wege) wegeEnd(); setSelected(null); closeCard(); }
    kartenLage();
  }
});
function hilfeZeile(id) {   /* Telefonseelsorge unter der Karte (Depression, bipolare Stoerung, Alkoholabhaengigkeit) */
  if (!SZ_DATEN.some(function (s) { return s.id === id && s.hilfe; })) return;
  var p = document.createElement('p'); p.className = 'hilfe'; p.textContent = TEXTE.hilfe;
  SZ.el.querySelector('.body').appendChild(p);
}
function szWeichen() {
  if (SZ.aktiv && SZ.offen) {
    SZ.zuklappen();
    var bm = SZ.el.querySelector('#bCardMin'); if (bm) bm.textContent = '+';
  }
}
function kartenLage() {
  if (!SZ || !SZ.el) return;
  SZ.el.classList.toggle('weg', $('scard').classList.contains('show') || $('info').classList.contains('show'));
  lv++;
}
/* Schalter gesund / bedroht / abgestorben in der Karte des Schlaganfalls (steht ueber dem aufklappbaren Teil) */
function zustandKnoepfe() {
  var w = document.createElement('div'); w.id = 'skZustand'; w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Zustand');
  ZUSTAENDE.forEach(function (t, i) {
    var b = document.createElement('button'); b.className = 'gh'; b.textContent = t; b.dataset.z = i;
    b.addEventListener('click', function () { setZustand(i); });
    w.appendChild(b);
  });
  SZ.el.insertBefore(w, SZ.el.querySelector('.body'));
}
function setZustand(z) {
  if (z && !S.zustand) sim.verstummen();
  if (!z && S.zustand) sim.nextVolley = sim.T;
  S.zustand = z;
  var w = $('skZustand');
  if (w) Array.prototype.forEach.call(w.children, function (b) { var on = +b.dataset.z === z; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  lv++;
}
/* MS-Stufe an einer Stelle (S.ms) */
function msStufe(n) {
  S.ms = n; if (n > 0) S.myelin = true;
  bedienungZeigen();
  lv++;
}
function msWahl(n) {   /* Regler im Reiter "Myelin & MS": "aus" schaltet auch das Krankheitsbild aus */
  msStufe(n);
  if (!n && MS_SZ.indexOf(SZ.aktiv) >= 0) SZ.setzen(null);
}
function setMyelin(an) {
  S.myelin = an;
  if (!an) { S.ms = 0; if (MS_SZ.indexOf(SZ.aktiv) >= 0) SZ.setzen(null); }
  applyVisibility(); bedienungZeigen(); lv++;
}
function bedienungZeigen() {
  var an = function (id, ja, text) { var b = $(id); if (!b) return; b.setAttribute('aria-pressed', ja ? 'true' : 'false'); b.classList.toggle('on', ja); if (text) b.querySelector('.st').textContent = ja ? 'an' : 'aus'; };
  an('swMy', S.myelin, true); an('swDauer', S.dauer, true);
  an('swNa', S.na, true); an('swK', S.k, true); an('swPump', S.pump, true); an('swLa', S.la, true); an('swBtx', S.btx, true);
  sim.SYN.forEach(function (s) { an('syn' + s.id, S.syn[s.id], true); });
  Array.prototype.forEach.call(document.querySelectorAll('#msSeg button'), function (b) { var on = +b.dataset.ms === S.ms; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  if ($('strength')) { $('strength').value = S.strength; $('strengthV').textContent = LVL[S.strength - 1]; $('takt').value = S.takt; $('taktV').textContent = TAKTL[S.takt - 1]; }
}

(function leiste() {
  var el = function (tag, cls, text, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  var tabs = el('div', 'tabs');
  var ids = ['paneStruct', 'paneReiz', 'paneIonen', 'paneMyelin', 'paneStoffe', 'paneDis', 'paneMed', 'paneUeben'], NP = ['paneReiz', 'paneIonen', 'paneMyelin', 'paneStoffe'];
  var panes = ids.map(function (id) { var p = el('div', NP.indexOf(id) >= 0 ? 'npane' : ''); p.id = id; return p; });
  ['Strukturen', 'Reiz', 'Ionen', 'Myelin & MS', 'Stoffe', 'Krankheitsbilder', 'Medikamente', 'Üben'].forEach(function (name, k) {
    var b = el('button', 'tab' + (k === 0 ? ' on' : ''), name, tabs);
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(tabs.children, function (x) { x.classList.remove('on'); });
      b.classList.add('on'); panes.forEach(function (pn, pk) { pn.style.display = pk === k ? '' : 'none'; });
      $('legend').classList.toggle('zu', k !== 0);
      railHoehe(window.innerWidth);
      if (ids[k] === 'paneIonen' || ids[k] === 'paneStoffe') schemaReiter();
    });
  });
  $('rail').appendChild(tabs);
  panes.forEach(function (pn, k) { if (k) pn.style.display = 'none'; $('rail').appendChild(pn); });
  var rail = panes[0], paneR = panes[1], paneI = panes[2], paneM = panes[3], paneS = panes[4], paneD = panes[5], paneMed = panes[6], paneU = panes[7];

  /* Reiter Reiz */
  var schalter = function (id, text, parent, klick) {
    var b = el('button', 'gh sw1', undefined, parent); b.id = id;
    el('span', '', text, b); el('span', 'st', '', b); b.addEventListener('click', klick); return b;
  };
  el('h2', 'dis-h', 'Eingehende Synapsen', paneR);
  var chips = el('div', 'chips', undefined, paneR);
  sim.SYN.forEach(function (s) {
    var b = schalter('syn' + s.id, s.id + (s.t === 'e' ? ' +' : ' –'), chips, function () { S.syn[s.id] = !S.syn[s.id]; bedienungZeigen(); lv++; });
    b.classList.add('chip', s.t);
    b.setAttribute('aria-label', (s.t === 'e' ? 'erregende' : 'hemmende') + ' Synapse ' + s.id);
  });
  el('p', 'hint', 'Schaltet einzelne erregende (+) und hemmende (–) Synapsen an Dendriten und Zellkörper an oder aus.', paneR);
  var regler = function (id, name, hint, parent, setzen) {
    var w = el('div', 'sl', undefined, parent), l = el('label', '', name, w); l.htmlFor = id; el('output', '', '', w).id = id + 'V';
    var r = el('input', '', undefined, w); r.type = 'range'; r.id = id; r.min = 1; r.max = 5; r.step = 1;
    r.addEventListener('input', function () { setzen(+r.value); bedienungZeigen(); });
    el('p', 'hint', hint, parent);
  };
  regler('strength', 'Reizstärke', 'Verstellt, wie viel Botenstoff eine erregende Synapse pro Reiz ausschüttet.', paneR, function (v) { S.strength = v; });
  regler('takt', 'Reiztakt', 'Verstellt, wie oft die vorgeschalteten Nervenzellen einen Reiz schicken.', paneR, function (v) { S.takt = v; sim.nextVolley = Math.min(sim.nextVolley, sim.T + PERIOD[v - 1]); });
  var zeile = el('div', 'reihe', undefined, paneR);
  var bv = el('button', 'gh', 'Einzelreiz senden', zeile); bv.id = 'bVolley'; bv.addEventListener('click', function () { if (!S.zustand) sim.sendVolley(); });
  schalter('swDauer', 'Dauerreiz', zeile, function () { S.dauer = !S.dauer; if (S.dauer) sim.nextVolley = sim.T; bedienungZeigen(); });
  el('p', 'hint', 'Einzelreiz: Alle eingeschalteten Synapsen feuern einmal gleichzeitig. Dauerreiz: Sie feuern immer wieder im eingestellten Takt.', paneR);

  /* Reiter Myelin & MS */
  schalter('swMy', 'Myelinscheiden', paneM, function () { setMyelin(!S.myelin); });
  el('p', 'hint', 'Legt die isolierenden Myelinscheiden um das Axon oder nimmt sie weg.', paneM);
  el('h2', 'dis-h', 'Multiple Sklerose', paneM);
  var seg = el('div', 'seg', undefined, paneM); seg.id = 'msSeg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Stufe der Multiplen Sklerose');
  ['aus', 'leicht', 'mittel', 'schwer'].forEach(function (t, i) { var b = el('button', 'gh', t, seg); b.dataset.ms = i; b.addEventListener('click', function () { msWahl(i); }); });
  el('p', 'hint', 'Stellt ein, wie stark Entzündungsherde die Myelinscheiden zerstört haben. Schaltet die Myelinscheiden bei Bedarf mit ein.', paneM);

  el('h2', 'dis-h', 'Wettlauf', paneM);
  var rc = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); rc.id = 'race'; rc.setAttribute('role', 'img'); rc.setAttribute('aria-label', 'Wettlauf dreier Nervenfasern'); paneM.appendChild(rc);
  var br = el('button', 'gh', 'Wettlauf starten', el('div', 'reihe', undefined, paneM)); br.id = 'btnRace';
  br.addEventListener('click', function () { if (!playing) $('bPlay').click(); if (SCH) SCH.rennen(); });
  el('p', 'hint', TEXTE.wettlauf, paneM);

  /* Reiter Ionen und Stoffe (Texte aus Joerns Datei) */
  var SCHALT = { swNa: 'na', swK: 'k', swPump: 'pump', swLa: 'la', swBtx: 'btx' };
  var ecke = function (x, p) { var d = el('div', 'ecard ' + x.art, undefined, p); el('b', '', x.karte, d); d.appendChild(document.createTextNode(x.text)); };
  [[TEXTE.ionen, paneI], [TEXTE.stoffe, paneS]].forEach(function (e) {
    e[0].forEach(function (x) {
      if (x.schalter) schalter(x.schalter, x.text, e[1], function () { var k = SCHALT[x.schalter]; S[k] = !S[k]; bedienungZeigen(); });
      else if (x.hinweis) el('p', 'hint', x.hinweis, e[1]);
      else ecke(x, e[1]);
    });
  });

  /* Krankheitsbilder, Medikamente: je Gruppe eine Ueberschrift, die Einleitung nur einmal */
  [[paneD, 'disease'], [paneMed, 'drug']].forEach(function (e) {
    GRUPPEN.forEach(function (g) { SZ.liste(e[0], e[1] + '-' + g[0], g[1], SZ_EINLEITUNG[e[1]]); });
    Array.prototype.slice.call(e[0].querySelectorAll('.dis-intro'), 1).forEach(function (p) { p.parentNode.removeChild(p); });
  });

  /* Ueben */
  el('p', 'dis-intro', 'Finde die gesuchte Struktur an der Nervenzelle und tippe sie an. Die Beschriftung verschwindet solange. Oder verfolge einen Weg: Tippe die Stationen der Reihe nach an.', paneU);
  var pb = el('div', 'pane-btn', undefined, paneU);
  var bq = el('button', 'gh', 'Strukturen finden', pb); bq.id = 'bQuiz';
  bq.addEventListener('click', function () { quiz ? quizEnd() : quizStart(); });
  var bw = el('button', 'gh', 'Wege verfolgen', pb); bw.id = 'bWege';
  bw.addEventListener('click', function () { wege ? wegeEnd() : wegeStart(); });
  el('h2', 'dis-h', 'Verstanden?', paneU);
  var fr = el('div', 'fragen', undefined, paneU);
  el('p', 'prog', '', fr).id = 'chkProg';
  TEXTE.verstanden.forEach(function (x) { ecke(x, fr); });
  el('div', '', undefined, fr).id = 'chkList';
  fragenZeigen();

  /* Strukturen */
  var gruppen = [];
  ORDER.forEach(function (s) { if (gruppen.indexOf(s.grp) < 0) gruppen.push(s.grp); });
  var hex = function (c) { return c.toString(16).padStart(6, '0'); };
  gruppen.forEach(function (g) {
    var wrap = el('div', 'grp'); el('h2', '', g, wrap);
    ORDER.filter(function (s) { return s.grp === g; }).forEach(function (s) {
      var row = el('div', 'row', undefined, wrap); row.id = 'row-' + s.id; row.tabIndex = 0;
      row.innerHTML = '<span class="sw" style="background:#' + hex(s.col) + '"></span><span class="nm"><b></b><i></i></span>';
      row.querySelector('b').textContent = s.de;
      row.querySelector('i').textContent = s.lat;
      var sw = row.querySelector('.sw');
      sw.title = 'Ebene ein- oder ausblenden';
      function flip() { ebene(s.id, !enabled[s.id]); }
      sw.addEventListener('click', function (e) { e.stopPropagation(); flip(); });
      row.addEventListener('click', function () { waehleListe(s.id); });
      row.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); waehleListe(s.id); }
        if (e.key === ' ') { e.preventDefault(); flip(); }
      });
    });
    rail.appendChild(wrap);
  });
})();

/* ---------- Verstanden? (sieben Fragen aus Joerns Datei: '?' offen, 'ok', 'h1' und 'h2' = Hilfe) ---------- */
function fragenZeigen(fokus) {
  var el = function (tag, cls, text, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (p) p.appendChild(e); return e; };
  var list = $('chkList'), n = 0; list.textContent = '';
  TEXTE.fragen.forEach(function (c, ix) {
    var st = CHK[c.id] || '?', hilfe = st === 'h1' || st === 'h2'; if (st === 'ok') n++;
    var setze = function (w) { return function () { CHK[c.id] = w; fragenZeigen(ix); }; };
    var knopf = function (t, p, w, an) { var b = el('button', 'gh', t, p); if (an !== undefined) { b.setAttribute('aria-pressed', an ? 'true' : 'false'); b.classList.toggle('on', an); } b.addEventListener('click', w); return b; };
    var box = el('div', 'chk' + (st === 'ok' ? ' ok' : (hilfe ? ' open' : '')), '', list), q = el('div', 'q', (ix + 1) + '. ' + c.q, box);
    el('span', 'badge', st === 'ok' ? '✓ verstanden' : (hilfe ? '? noch üben' : 'offen'), q);
    var row = el('div', 'reihe', '', box), ja = knopf('Ja, verstanden', row, setze('ok'), st === 'ok');
    knopf('Noch nicht', row, setze(st === 'h2' ? 'h2' : 'h1'), hilfe);
    if (hilfe) {
      var hp = el('div', 'help', '', box); el('p', '', 'Hilfe 1: ' + c.h1, hp);
      var r2 = el('div', 'reihe', '', hp);
      c.show.forEach(function (s) { knopf(s[0], r2, function () { voreinstellung(s[1]); }).classList.add('prim'); });
      if (st === 'h1') knopf('Ich brauche mehr Hilfe', r2, setze('h2')); else el('p', 'h2', 'Hilfe 2: ' + c.h2, hp);
      knopf('Jetzt verstanden ✓', el('div', 'reihe', '', hp), setze('ok'));
    }
    if (ix === fokus) ja.focus({ preventScroll: true });
  });
  $('chkProg').textContent = n + ' von ' + TEXTE.fragen.length + ' Teilen verstanden';
}
/* "In der Simulation zeigen": Grundstellung, dann die Einstellung der Frage (Joerns preset); Tempo 2 seiner Datei = langsam, sonst normal */
function voreinstellung(name) {
  if (quiz) quizEnd(); if (wege) wegeEnd();
  setSelected(null); if (SZ.aktiv) SZ.setzen(null);
  Object.assign(S, { syn: { E1: true, E2: true, E3: true, H1: false, H2: false }, strength: 3, takt: 2, dauer: true, na: true, k: true, pump: true, myelin: true, ms: 0, la: false, btx: false });
  var ort = { ruhe: 'hillock', ap: 'node', summe: 'hillock', synapse: 'synapse', myelin: 'node', ms: 'axon', la: 'node', btx: 'node' }[name];
  if (name === 'ruhe' || name === 'summe') S.dauer = false;
  if (name === 'ap' || name === 'synapse') S.takt = 1;
  if (name === 'ms') { S.ms = 2; S.takt = 3; }
  if (name === 'la') S.la = true;
  if (name === 'btx') S.btx = true;
  sim.reset(); rest = 0;
  $(name === 'ap' || name === 'synapse' ? 'bS0' : 'bS1').click(); if (!playing) $('bPlay').click();
  applyVisibility(); bedienungZeigen(); lv++;
  if (SCH) SCH.oeffne(ort);
}

/* ---------- Schema: Desktop unter der verkleinerten Zelle, Handy an ihrer Stelle ---------- */
function schemaAn() { return !!(SCH && SCH.offen); }
function schemaReiter() {   /* Reiter Ionen und Stoffe oeffnen die Lupe an einer Stelle mit Natriumkanaelen */
  if (!SCH) return;
  if (quiz) quizEnd(); if (wege) wegeEnd();
  if (selected && window.innerWidth <= 1000) setSelected(null);
  SCH.oeffne(['hillock', 'axon', 'node'].indexOf(SCH.ort) >= 0 ? SCH.ort : 'node');
}
function schemaWechsel() {
  var an = schemaAn();
  $('bSchema').classList.toggle('on', an); $('bSchema').setAttribute('aria-pressed', an ? 'true' : 'false');
  lv++;
}
$('bSchema').onclick = function () {
  if (!SCH) return;
  if (SCH.offen) { SCH.zu(); return; }
  if (quiz) quizEnd(); if (wege) wegeEnd();
  if (selected && window.innerWidth <= 1000) setSelected(null);
  if (aktiv) gehe(0);
  if (SCH.szene) SCH.oeffneWirkort(); else SCH.oeffne();
};
var RING_P = {};
function ringBild(w, h) {   /* Ring am Ort der Lupe bzw. an der Synapse (nur Desktop) */
  var e = $('schRing'), ort = schemaAn() && w > 1000 ? (SCH.wirkort() ? (SCH.synapse() ? 'synapse' : null) : SCH.ort) : null;
  if (!ort) { if (e.style.display !== 'none') e.style.display = 'none'; return; }
  if (!RING_P[ort]) {
    var an = function (i) { return ZUB.kurve.getPointAt(uSim(i + 0.5)); };
    RING_P[ort] = { e1: function () { return ZUB.syn[0].p; }, h1: function () { return ZUB.syn[3].p; }, hillock: function () { return an(0); }, axon: function () { return an(12); }, node: function () { return an(32); }, synapse: function () { return V(KNOPF[0][0] + 0.3 * KNOPF_D[0][0], KNOPF[0][1] + 0.3 * KNOPF_D[0][1], KNOPF[0][2]); } }[ort]();
  }
  pv.copy(RING_P[ort]).project(camera);
  e.style.display = 'block'; e.style.left = ((pv.x * 0.5 + 0.5) * w).toFixed(1) + 'px'; e.style.top = ((-pv.y * 0.5 + 0.5) * h).toFixed(1) + 'px';
}

function durchsicht(an) {
  seeThrough = an;
  $('bSee').classList.toggle('on', an); $('bSee').setAttribute('aria-pressed', an ? 'true' : 'false');
  applyLook();
  lv++;
  if (quiz) quizNeu(true);
}
$('bSee').onclick = function () { durchsicht(!seeThrough); };
$('bUmg').onclick = function () { umgebungSetzen(!umgebung); if (quiz) quizNeu(true); };
$('bCls').onclick = function () { setSelected(null); };
$('bLab').onclick = function () {
  showLabels = !showLabels;
  this.classList.toggle('on', showLabels); this.setAttribute('aria-pressed', showLabels ? 'true' : 'false');
  $('labels').style.display = showLabels ? '' : 'none';
  $('leaders').style.display = showLabels ? '' : 'none';
  lv++;
};

var wzBeob = null;
function wzLoeschen() {
  document.body.style.removeProperty('--wz');
  if (!document.body.getAttribute('style')) document.body.removeAttribute('style');
}
function wzMessen() {
  if (!window.matchMedia('(max-width:1000px)').matches) { wzLoeschen(); return; }
  document.body.style.setProperty('--wz', Math.ceil($('tools').getBoundingClientRect().height) + 'px');
}
function wzEnde() {
  if (wzBeob) { wzBeob.disconnect(); wzBeob = null; }
  wzLoeschen();
}
wzMessen();
if (window.ResizeObserver) { wzBeob = new ResizeObserver(wzMessen); wzBeob.observe($('tools')); }

/* =====================================================================
   4. Kamera: Ausschnitte, freier Bildbereich
   ===================================================================== */
var AUSSCHNITTE = [
  { name: 'Übersicht', theta: UEBERSICHT.theta, phi: UEBERSICHT.phi, target: V(UEBERSICHT.ziel[0], UEBERSICHT.ziel[1], UEBERSICHT.ziel[2]), ext: UEBERSICHT.ext, halb: UEBERSICHT.halb },
  { name: 'Zellkörper', theta: 0, phi: 1.5, target: V(-4.2, 2.6, 0), ext: [5.4, 5.4], halb: 2.8 },
  { name: 'Axon', theta: 0, phi: 1.5, target: V(0.5, -0.1, 0), ext: [6.8, 6.2], halb: 3.4 },
  { name: 'Endknöpfchen', theta: 0, phi: 1.5, target: V(5.3, -3.9, 0.2), ext: [4.4, 4.8], halb: 2.3 }
];
var view = { theta: UEBERSICHT.theta, phi: UEBERSICHT.phi, dist: 30, target: AUSSCHNITTE[0].target.clone() };
var orbit = Kern.orbit(canvas, view, { minDist: 2.5, maxDist: 80 });
var aktiv = 0, fitDist = 0;
/* offene Szenariokarte: Desktop (ausgeklappt) links neben dem Modell, Handy (eingeklappt) oben darueber; das Modell ruckt in den freien Bereich.
   Ausgeklappt am Handy verdeckt die Karte bewusst mehr, dann bleibt der Ausschnitt wie ohne Karte */
function karteOffen(w) {
  var k = SZ && SZ.el;
  if (!k || !k.classList.contains('show') || k.classList.contains('weg')) return null;
  return k.classList.contains('min') === (w <= 1000) ? k : null;
}
function bereich(w, h) {
  var tr = $('tools').getBoundingClientRect();
  var r = bereichFuer(w, h, tr.top, tr.bottom, document.body.classList.contains('ueben')), k = karteOffen(w);
  if (k && w > 1000) { r.x0 = Math.ceil(k.getBoundingClientRect().right) + 8; r.fit = 100; }
  if (schemaAn() && w > 1000) { r.y1 = Math.max(r.y0 + 60, $('schema').getBoundingClientRect().top - 10); r.x0 = Math.max(r.x0, $('schema').getBoundingClientRect().left); r.fit = 6; return r; }
  if (k && w <= 1000) r.y0 = Math.min(r.y1 - 120, Math.ceil(k.getBoundingClientRect().bottom) + 8);
  return r;
}
/* aktueller Ausschnitt; am Handy zeigt die Uebersicht unter der Karte nur Zellkoerper und Anfang des Axons (sonst waeren sie zu klein) */
var KARTE_HANDY = { name: 'Karte', theta: 0, phi: 1.5, target: V(-2.5, 1.55, 0), ext: [9.4, 7.6], halb: 4.6 };
function ausschnittJetzt() { var w = window.innerWidth; return aktiv === 0 && w <= 1000 && karteOffen(w) ? KARTE_HANDY : AUSSCHNITTE[aktiv]; }
function distFuer(a, w, h) { return abstandFuer(a.ext, bereich(w, h), camera.fov, h); }
function gehe(i) {
  if (!AUSSCHNITTE[i]) return;
  aktiv = i;
  var a = ausschnittJetzt();
  for (var k = 0; k < AUSSCHNITTE.length; k++) $('cam' + k).classList.toggle('on', k === i);
  VIS = {};
  var w = window.innerWidth, h = window.innerHeight, d = distFuer(a, w, h);
  var dth = a.theta - view.theta; dth -= Math.round(dth / (2 * PI)) * 2 * PI;
  orbit.anim = Kern.fahrt(view, { theta: view.theta + dth, phi: a.phi, dist: d, target: a.target }, 700);
  fitDist = d;
  lv++;
  if (quiz && !autoGehe) quizNeu(true);
}
for (var ci = 0; ci < AUSSCHNITTE.length; ci++) (function (i) { $('cam' + i).onclick = function () { if (schemaAn() && window.innerWidth <= 1000) SCH.zu(); gehe(i); }; })(ci);

function groesse(w, h) {
  var r = bereich(w, h), a = ausschnittJetzt();
  camera.setViewOffset(w, h, w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2, w, h);
  camera.updateProjectionMatrix();
  var d = distFuer(a, w, h);
  if (!fitDist || (!orbit.anim && Math.abs(view.dist - fitDist) < 1e-6)) view.dist = d;
  fitDist = d;
  Kern.linienFlaeche($('leaders'), w, h);
  railHoehe(w);
  wzMessen();
  lv++;
}
var karteWar = false;
function kartenAnpassen() {   /* Karte auf- oder zugegangen: Modell weich in den freien Bereich und wieder zurueck */
  var w = window.innerWidth, h = window.innerHeight, k = !!karteOffen(w);
  if (schemaAn()) {
    if (w <= 1000) {   /* Handy: das Schema beginnt unter der eingeklappten Karte */
      var ke = SZ.el, sicht = ke.classList.contains('show') && !ke.classList.contains('weg'), oben = sicht ? (ke.classList.contains('min') ? Math.ceil(ke.getBoundingClientRect().bottom) + 6 + 'px' : $('schema').style.top) : '';
      if ($('schema').style.top !== oben) $('schema').style.top = oben;
    } else { $('schema').style.top = ''; k = 'schema' + Math.round($('schema').getBoundingClientRect().left); }
  }
  if (k === karteWar) return;
  karteWar = k; VIS = {};
  var a = ausschnittJetzt(), d = distFuer(a, w, h);
  fitDist = -1; groesse(w, h);
  orbit.anim = Kern.fahrt(view, { theta: view.theta, phi: view.phi, dist: d, target: a.target }, 400);
}
$('legend').querySelector('h4').addEventListener('click', function () { $('legend').classList.toggle('zu'); railHoehe(window.innerWidth); });
function railHoehe(w) {
  var rail = $('rail'), lg = $('legend').getBoundingClientRect(), rt = rail.getBoundingClientRect().top;
  rail.style.maxHeight = (w > 1000 && lg.height > 0 && lg.top > rt + 160) ? Math.floor(lg.top - 12 - rt) + 'px' : '';
}
function ansicht(theta, phi, dist, target) {
  if (theta !== undefined) view.theta = theta * DEG;
  if (phi !== undefined) view.phi = phi * DEG;
  if (dist !== undefined) view.dist = dist;
  if (target) view.target.set(target[0], target[1], target[2]);
  orbit.anim = null;
}

/* =====================================================================
   Erklaerkarte (Ueben): Kicker, Titel, Text; unten links wie die Infokarte (Handy: ueber Anzeige und Werkzeugleiste)
   ===================================================================== */
function showCard(kick, title, lead, after, istQuiz) {
  $('sKick').textContent = kick; $('sTitle').textContent = title;
  $('sLead').textContent = lead;
  var A = $('sAfter'); A.innerHTML = '';
  $('sQa').style.display = istQuiz ? 'flex' : 'none';
  if (selected && !istQuiz) setSelected(null);
  $('scard').classList.add('show');
  $('info').classList.remove('show');
  kartenLage();
  lv++;
}
function closeCard() {
  $('scard').classList.remove('show');
  kartenLage();
  lv++;
}
function leuchte(id, an) { if (STRUCT[id]) emissiv(id, an ? 0.28 : 0); }
/* Ueben "Strukturen finden"; Math.random nur hier, bei der Auswahl der gesuchten Struktur */
function quizAusschnitte(id) { return NUR_INNEN[id] || [0]; }
function quizPool(bleibe) {
  return ORDER.filter(function (s) {
    if (!s.meshes.length || !enabled[s.id] || (s.id === 'myelin' && !S.myelin)) return false;
    if (bleibe && quizAusschnitte(s.id).indexOf(aktiv) < 0) return false;
    return true;
  }).map(function (s) { return s.id; });
}
function quizNext(bleibe) {
  var pool = quizPool(bleibe); if (!pool.length) return quizEnd();
  var id; do { id = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && id === quiz.last);
  quiz.target = id; quiz.last = id; quiz.wait = false;
  var ziele = quizAusschnitte(id);
  if (ziele.indexOf(aktiv) < 0) { autoGehe = true; quiz.auto = true; gehe(ziele[0]); autoGehe = false; }
  showCard('Üben', 'Tippe im Modell an: ' + STRUCT[id].de, 'Drehe die Nervenzelle, wenn du die Struktur nicht gleich siehst.', null, true);
  $('sScore').textContent = quiz.ok + ' von ' + quiz.n + ' richtig';
}
function quizNeu(bleibe) { if (quiz.target) leuchte(quiz.target, false); clearTimeout(quizT); quizNext(bleibe); }
function uebenKlasse() { document.body.classList.toggle('ueben', !!(quiz || wege)); groesse(window.innerWidth, window.innerHeight); }
function quizStart() {
  if (SCH) SCH.zu();
  if (wege) wegeEnd();
  setSelected(null); quiz = { n: 0, ok: 0, target: null, last: null, wait: false, vor: aktiv, auto: false };
  $('bQuiz').classList.add('on'); $('bQuiz').textContent = 'Üben beenden';
  $('qNext').textContent = 'Nächste'; $('qNext').style.display = '';
  uebenKlasse(); lv++; quizNext();
}
function quizEnd() {
  clearTimeout(quizT);
  if (quiz && quiz.target) leuchte(quiz.target, false);
  var vor = quiz && quiz.auto ? quiz.vor : -1;
  quiz = null; closeCard(); $('bQuiz').classList.remove('on'); $('bQuiz').textContent = 'Strukturen finden';
  uebenKlasse();
  if (vor >= 0 && vor !== aktiv) gehe(vor);
}
function quizAntwort(sid, durch) {
  var Q = quiz; if (!Q || !Q.target || Q.wait) return;
  Q.n++; Q.wait = true;
  var ok = sid === Q.target || durch.indexOf(Q.target) >= 0; if (ok) { Q.ok++; sid = Q.target; }
  var L = $('sLead'); L.innerHTML = '';
  var sp = document.createElement('span'); sp.className = ok ? 'ok' : 'no';
  sp.textContent = ok ? 'Richtig.' : (sid && STRUCT[sid] ? 'Das war: ' + STRUCT[sid].de + '. Die gesuchte Struktur leuchtet jetzt.' : 'Daneben – die gesuchte Struktur leuchtet jetzt.');
  L.appendChild(sp);
  $('sScore').textContent = Q.ok + ' von ' + Q.n + ' richtig';
  leuchte(Q.target, true);
  var tg = Q.target;
  quizT = setTimeout(function () { leuchte(tg, false); if (quiz) quizNext(); }, ok ? 1200 : 2400);
}
/* Ueben "Wege verfolgen": Ablauf wie in der Zotte */
function wegeName(s) { return s.de || STRUCT[s.ids[0]].de; }
function wegeLeuchtAus() {
  clearTimeout(wegeT);
  if (wege && wege.leucht) wege.leucht.forEach(function (id) { leuchte(id, false); });
  if (wege) wege.leucht = [];
}
function wegeLeuchte(ids, ms) {
  wegeLeuchtAus();
  ids.forEach(function (id) { leuchte(id, true); });
  wege.leucht = ids.slice();
  wegeT = setTimeout(wegeLeuchtAus, ms);
}
function wegeAnsicht() {
  var s = WEGE[wege.nr].stationen[wege.st]; if (!s) return;
  var ziel = s.an || 0;
  if (ziel !== aktiv) { autoGehe = true; gehe(ziel); autoGehe = false; }
}
function wegeZeigen() {
  var w = WEGE[wege.nr];
  showCard('Üben · Wege verfolgen', w.titel, '', null, true);
  var L = $('sLead');
  var kasten = function (kl) { var d = document.createElement('div'); d.className = kl; L.appendChild(d); return d; };
  var zeile = function (kl, t, in_) { var d = document.createElement('div'); d.className = kl; d.textContent = t; (in_ || L).appendChild(d); return d; };
  var txt = kasten('wg-text' + (wege.fertig ? ' fertig' : ''));
  zeile('wg-auf', w.aufgabe, txt);
  zeile('wg-liste', wege.liste.length || wege.fertig ? wege.liste.join(' → ') + (wege.fertig ? '' : ' → …') : '…');
  if (wege.text) zeile('wg-rueck ' + (wege.text.ok ? 'ok' : 'no'), wege.text.t);
  if (wege.fertig) zeile('wg-ab', w.abschluss, kasten('wg-abw'));
  $('sScore').textContent = wege.ok + ' von ' + wege.n + ' Stationen auf Anhieb richtig';
  $('qNext').style.display = 'none';
}
function wegeSetzen(nr) {
  wegeLeuchtAus();
  wege.nr = nr; wege.st = 0; wege.fehl = 0; wege.liste = []; wege.fertig = false; wege.text = null;
  wegeAnsicht();
  wegeZeigen();
}
function wegeStart() {
  if (SCH) SCH.zu();
  if (quiz) quizEnd();
  setSelected(null);
  wege = { nr: 0, st: 0, n: 0, ok: 0, fehl: 0, liste: [], fertig: false, text: null, leucht: [], vorher: { durch: seeThrough, aktiv: aktiv } };
  durchsicht(true);
  $('bWege').classList.add('on'); $('bWege').textContent = 'Wege beenden';
  uebenKlasse();
  wegeSetzen(0);
}
function wegeEnd() {
  var v = wege && wege.vorher;
  wegeLeuchtAus();
  wege = null; closeCard(); uebenKlasse();
  $('bWege').classList.remove('on'); $('bWege').textContent = 'Wege verfolgen';
  if (v) { durchsicht(v.durch); if (v.aktiv !== aktiv) gehe(v.aktiv); }
}
function wegeAntwort(sid, durch) {
  var W = wege; if (!W || W.fertig || !sid) return;
  var w = WEGE[W.nr], s = w.stationen[W.st], name = wegeName(s);
  var ok = s.ids.some(function (id) { return id === sid || durch.indexOf(id) >= 0; });
  if (ok) {
    if (!W.fehl) W.ok++;
    W.n++; W.liste.push(name); W.st++; W.fehl = 0;
    W.text = { ok: true, t: 'Richtig: ' + name + '.' };
    wegeLeuchte(s.ids, 1200);
  } else {
    W.fehl++;
    var das = 'Das war: ' + (STRUCT[sid] ? STRUCT[sid].de : '?') + '. ';
    if (W.fehl < 2) W.text = { ok: false, t: das + 'Gesucht ist die ' + (W.st === 0 ? 'erste' : 'nächste') + ' Station.' };
    else {
      W.text = { ok: false, t: das + 'Die gesuchte Station leuchtet jetzt.' };
      W.n++; W.liste.push(name); W.st++; W.fehl = 0;
      wegeLeuchte(s.ids, 2400);
    }
  }
  if (W.st >= w.stationen.length) W.fertig = true; else wegeAnsicht();
  wegeZeigen();
}
$('sClose').onclick = function () { if (quiz) quizEnd(); else if (wege) wegeEnd(); else closeCard(); };
$('qNext').onclick = function () { if (quiz) quizNeu(); };
$('qStop').onclick = function () { if (quiz) quizEnd(); else if (wege) wegeEnd(); };

/* Antippen: sichtbare Strukturen; durchscheinende Huellen zaehlen nur, wenn dahinter nichts Dichteres getroffen wird */
var ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function trefferAn(cx, cy) {
  var r = canvas.getBoundingClientRect();
  ndc.x = ((cx - r.left) / r.width) * 2 - 1;
  ndc.y = -((cy - r.top) / r.height) * 2 + 1;
  ray.setFromCamera(ndc, camera);
  var hits = ray.intersectObjects(root.children, true), treffer = null, weich = null, durch = [];
  for (var i = 0; i < hits.length && !treffer; i++) {
    var o = hits[i].object, sid = o.userData.sid;
    if (!sid || !sichtbar(o) || !enabled[sid]) continue;
    durch.push(sid);
    if (weichMat(o)) { if (!weich) weich = sid; }
    else treffer = sid;
  }
  return { treffer: treffer, weich: weich, durch: durch };
}
function canvasKlick(e) {
  if (orbit.dragged) return;
  var t = trefferAn(e.clientX, e.clientY), name = t.treffer || t.weich || null;
  if (wege) { wegeAntwort(name, t.durch); return; }
  if (quiz) { quizAntwort(name, t.durch); return; }
  setSelected(name);
}
canvas.addEventListener('click', canvasKlick);

/* =====================================================================
   5. Beschriftung mit Fuehrungslinien in Spalten - wird nur neu gelegt, wenn sich die Ansicht aendert; dazu die kleinen Namen E1-H2 und die roten Kreuze der Ausfaelle
   ===================================================================== */
var KAND = {};   /* Kandidaten fuer den Ankerpunkt je Struktur; sichtPruefen waehlt in der ruhenden Ansicht den ersten sichtbaren */
function ankerBerechnen() {
  var cu = axonKurve(), D = dendriten();
  var an = function (s, dz) { var p = cu.getPointAt(uSim(s)); p.z += dz; return p; };
  var P = function (a) { return V(a[0], a[1], a[2]); };
  var den = [];
  [1, 0, 2, 4, 3].forEach(function (k) { [3, 4, 2].forEach(function (i) { var p = D.pfade[k][i].clone(); p.z += 0.2; den.push(p); }); });
  KAND.dendriten = den;
  KAND.zellkoerper = [[-5.15, 2.05, 0.75], [-4.3, 1.95, 0.95], [-5.45, 2.9, 0.55], [-4.7, 3.7, 0.7], [-3.9, 3.4, 0.8]].map(P);
  KAND.zellkern = [[KERN_P[0], KERN_P[1], KERN_P[2] + KERN_R], [KERN_P[0] - 0.2, KERN_P[1] - 0.15, KERN_P[2] + 0.45]].map(P);
  KAND.axonhuegel = [[-3.25, 2.05, 0.4], [-3.45, 2.2, 0.45], [-3.05, 1.9, 0.3]].map(P);
  KAND.axon = [an(3.5, 0.22), an(5, 0.22), an(0.2, 0.2)].concat([0, 1].map(function (i) { var p = astPunkte(i)[18].clone(); p.z += 0.17; return p; }));
  KAND.myelin = [20.5, 28.5, 12.5, 36.5, 44.5].map(function (s) { return an(s, 0.4); });
  KAND.schnuerring = [24.5, 32.5, 16.5, 40.5, 8.5, 48.5].map(function (s) { return an(s, 0.27); });
  KAND.endknopf = [0, 1].map(function (i) { return V(KNOPF[i][0] - 0.1 * KNOPF_D[i][0], KNOPF[i][1] + 0.15, KNOPF[i][2] + 0.38); });
  KAND.spalt = [1, 0].map(function (i) { return V(KNOPF[i][0] + 0.36 * KNOPF_D[i][0], KNOPF[i][1] + 0.36 * KNOPF_D[i][1], KNOPF[i][2] + 0.4); });
  KAND.folgeneuron = [[FOLGE[0][0], FOLGE[0][1] + 0.2, 0.9], [FOLGE[1][0], FOLGE[1][1], 0.75], [FOLGE[0][0] - 0.3, FOLGE[0][1] - 0.3, 0.85]].map(P);
  KAND.oligo = [[OLIGO[0], OLIGO[1], OLIGO[2] + 0.36], [OLIGO[0] + 0.2, OLIGO[1] + 0.2, OLIGO[2] + 0.3]].map(P);
  KAND.astro = [[ASTRO[0], ASTRO[1], ASTRO[2] + 0.38], [ASTRO[0] - 0.25, ASTRO[1] + 0.1, ASTRO[2] + 0.3]].map(P);
  var kap = kurvePkt(KAP_P);
  KAND.kapillare = [0.22, 0.4, 0.75, 0.9, 0.55].map(function (u) { var p = kap.getPointAt(u); p.z += KAP_R; return p; });
}
var sKey = '', sT = 0, sOk = true, sichtVer = 0, VIS = {};
var rayS = new THREE.Raycaster(), dirS = new THREE.Vector3();
function frei(id, p) {
  dirS.copy(p).sub(camera.position); var d = dirS.length(); dirS.normalize();
  rayS.set(camera.position, dirS); rayS.far = d;
  var hits = rayS.intersectObjects(root.children, true);
  for (var i = 0; i < hits.length; i++) {
    var o = hits[i].object, sid = o.userData.sid;
    if (!sid || sid === id || !sichtbar(o) || !enabled[sid] || weichMat(o)) continue;
    if (hits[i].distance < d - 0.12) return false;
  }
  return true;
}
var pS = new THREE.Vector3();
function imBild(p) {
  pS.copy(p).project(camera);
  return pS.z < 1 && Math.abs(pS.x) < 0.92 && Math.abs(pS.y) < 0.92;
}
function sichtPruefen(now, w, h) {
  var k = [view.theta.toFixed(4), view.phi.toFixed(4), view.dist.toFixed(3), view.target.x.toFixed(3), view.target.y.toFixed(3), view.target.z.toFixed(3), w, h, lv, aktiv].join('|');
  if (k !== sKey) { sKey = k; sT = now; sOk = false; return; }
  if (sOk || orbit.anim || now - sT < 150) return;
  sOk = true;
  camera.updateMatrixWorld(); root.updateMatrixWorld(true);
  LISTEN[aktiv].forEach(function (id) {
    if (!enabled[id]) return;
    var c = KAND[id] || [], i;
    VIS[id] = null;
    for (i = 0; i < c.length; i++) if (imBild(c[i]) && frei(id, c[i])) { VIS[id] = c[i]; break; }
  });
  sichtVer++;
}
var KARTE_NAMEN = ['dendriten', 'zellkoerper', 'zellkern', 'axon', 'myelin', 'schnuerring', 'endknopf'];
var HANDYNAME = { schnuerring: 'Schnürring', myelin: 'Myelin', spalt: 'Spalt', zellkoerper: 'Zellkörper' };
var HANDY_GROSS = ['dendriten', 'zellkoerper', 'axon', 'myelin', 'endknopf'];
var LISTEN = [
  ['dendriten', 'zellkoerper', 'zellkern', 'axonhuegel', 'axon', 'myelin', 'schnuerring', 'endknopf', 'spalt', 'folgeneuron', 'oligo', 'astro', 'kapillare'],
  ['dendriten', 'zellkoerper', 'zellkern', 'axonhuegel', 'axon', 'astro', 'kapillare'],
  ['axon', 'myelin', 'schnuerring', 'oligo', 'astro', 'kapillare'],
  ['axon', 'endknopf', 'spalt', 'folgeneuron']
];
var labelBox = $('labels'), leaderSvg = $('leaders');
var LAB = {};
ORDER.forEach(function (d) {
  var b = Kern.beschriftung(labelBox, leaderSvg, d.de, d.lat);
  b.nm = b.el.querySelector('b'); b.de = d.de;
  LAB[d.id] = b;
});
LAB.herd = Kern.beschriftung(labelBox, leaderSvg, 'Entmarkungsherd', '');
LAB.herd.nm = LAB.herd.el.querySelector('b'); LAB.herd.de = 'Entmarkungsherd';
var pv = new THREE.Vector3(), lastKey = '';
function schneiden(ax, ay, bx, by, cx, cy, dx, dy) {
  var o = function (px, py, qx, qy, rx, ry) { return (qx - px) * (ry - py) - (qy - py) * (rx - px); };
  var d1 = o(ax, ay, bx, by, cx, cy), d2 = o(ax, ay, bx, by, dx, dy), d3 = o(cx, cy, dx, dy, ax, ay), d4 = o(cx, cy, dx, dy, bx, by);
  return d1 * d2 < 0 && d3 * d4 < 0;
}
function herdOrt() { var p = axonKurve().getPointAt(uSim(mitteAbschnitt(1))); p.y -= 0.3; p.z += 0.2; return p; }
var HERD_P = herdOrt();
function layoutLabels(w, h) {
  var key = [view.theta.toFixed(4), view.phi.toFixed(4), view.dist.toFixed(3), view.target.x.toFixed(3), view.target.y.toFixed(3), view.target.z.toFixed(3), w, h, lv, aktiv, sichtVer].join('|');
  if (key === lastKey) return;
  lastKey = key;
  var narrow = w < 1000, r = bereich(w, h), a = AUSSCHNITTE[aktiv];
  var pxcm = h / (2 * view.dist * Math.tan(camera.fov * PI / 360)), cx = (r.x0 + r.x1) / 2;
  var labW = r.labW;
  var colL = Math.min(cx - 20, Math.max(r.x0 + labW + 4, cx - a.halb * pxcm - 12));
  var colR = Math.max(cx + 20, Math.min(r.x1 - labW - 4, cx + a.halb * pxcm + 12));
  var topL = r.y0, topR = narrow ? Math.max(r.y0, 112) : Math.max(r.y0, $('tools').getBoundingClientRect().bottom + 16);
  var mt = $('mess').getBoundingClientRect().top;
  var botL = narrow ? r.y1 - 6 : h - 40, botR = narrow ? botL : Math.min(botL, mt - 22);
  var unten = $('info').classList.contains('show');
  var kk = SZ.el && SZ.el.classList.contains('show') && !SZ.el.classList.contains('weg') ? SZ.el : null;
  if (narrow && kk) { var kb = kk.getBoundingClientRect().bottom + 14; topL = Math.max(topL, kb); topR = Math.max(topR, kb); }
  if (!narrow && (unten || (kk && !karteOffen(w)))) botL = Math.min(botL, h - 22 - (unten ? $('info') : kk).offsetHeight - 24);
  var gap = narrow ? 24 : 36, items = [];
  Object.keys(LAB).forEach(function (id) { var b = LAB[id]; b.el.style.display = 'none'; b.ln.style.display = 'none'; b.dot.style.display = 'none'; });
  if (showLabels && !quiz && !wege && !(narrow && (selected || unten || (kk && !kk.classList.contains('min'))))) {
    var liste = LISTEN[aktiv].slice();
    if (!narrow && karteOffen(w)) liste = liste.filter(function (id) { return KARTE_NAMEN.indexOf(id) >= 0; });   /* neben der Karte ist wenig Platz */
    if (S.ms > 0 && S.myelin && (aktiv === 0 || aktiv === 2)) liste.push('herd');
    liste.forEach(function (id) {
      if (id !== 'herd' && (!enabled[id] || (id === 'myelin' && !S.myelin))) return;
      if (narrow && aktiv === 0 && id !== 'herd' && HANDY_GROSS.indexOf(id) < 0) return;
      var an = id === 'herd' ? HERD_P : (id in VIS ? VIS[id] : (KAND[id] || [])[0]);
      if (!an) return;
      pv.copy(an).project(camera);
      if (pv.z > 1) return;
      var sx = (pv.x * 0.5 + 0.5) * w, sy = (-pv.y * 0.5 + 0.5) * h;
      if (sx < 4 || sx > w - 4 || sy < r.y0 - 30 || sy > botL + 20) return;
      items.push({ id: id, sx: sx, sy: sy });
    });
  }
  items.forEach(function (it) { it.side = it.sx < cx ? 'l' : 'r'; });
  ['l', 'r'].forEach(function (side) {
    var g = items.filter(function (it) { return it.side === side; }).sort(function (p, q) { return p.sy - q.sy; });
    var top = side === 'l' ? topL : topR, bot = side === 'l' ? botL : botR, gp = g.length > 1 ? Math.min(gap, (bot - top) / (g.length - 1)) : gap, y = top;
    g.forEach(function (it) { it.ly = Math.max(y, Math.min(bot, it.sy)); y = it.ly + gp; });
    var over = y - gp - bot;
    if (over > 0) {
      g.forEach(function (it) { it.ly -= over; });
      y = top; g.forEach(function (it) { it.ly = Math.max(it.ly, y); y = it.ly + gp; });
    }
    var ex = function () { return side === 'l' ? colL + 7 + 16 : colR - 7 - 16; };
    for (var rd = 0, getauscht = true; getauscht && rd < 60; rd++) {
      getauscht = false;
      for (var m = 0; m < g.length; m++) for (var n = m + 1; n < g.length; n++) {
        if (schneiden(g[m].sx, g[m].sy, ex(g[m]), g[m].ly, g[n].sx, g[n].sy, ex(g[n]), g[n].ly)) {
          var t = g[m].ly; g[m].ly = g[n].ly; g[n].ly = t; getauscht = true;
        }
      }
    }
  });
  items.forEach(function (it) {
    var b = LAB[it.id], lx = it.side === 'l' ? colL : colR;
    b.el.style.display = ''; b.ln.style.display = ''; b.dot.style.display = '';
    b.nm.textContent = narrow && HANDYNAME[it.id] || b.de;
    b.el.className = 'lbl ' + it.side + ((selected && it.id !== selected) ? ' dim' : '') + (it.id === selected ? ' sel' : '');
    var bw = b.el.offsetWidth;   /* lange Namen bleiben im Bild */
    lx = it.side === 'l' ? Math.max(lx, bw + 4) : Math.min(lx, w - bw - 4);
    b.el.style.left = lx + 'px'; b.el.style.top = it.ly + 'px';
    b.el.style.transform = it.side === 'l' ? 'translate(-100%,-50%)' : 'translateY(-50%)';
    var ex = it.side === 'l' ? lx + 7 : lx - 7;
    b.ln.setAttribute('points', it.sx + ',' + it.sy + ' ' + (ex + (it.side === 'l' ? 16 : -16)) + ',' + it.ly + ' ' + ex + ',' + it.ly);
    b.dot.setAttribute('cx', it.sx); b.dot.setAttribute('cy', it.sy);
  });
}
/* kleine Namen E1-H2 und die roten Kreuze der Ausfaelle (folgen jedem Bild) */
var synLab = [], kreuze = [];
function kleinLabel(cls, text) { var e = document.createElement('div'); e.className = cls; e.textContent = text; e.style.display = 'none'; labelBox.appendChild(e); return e; }
function kleinAnlegen() {
  ZUB.syn.forEach(function (z) { synLab.push(kleinLabel('slab ' + z.t, z.id)); });
  for (var i = 0; i < 6; i++) kreuze.push(kleinLabel('kreuz', '✕'));
}
function setzeKlein(e, p, w, h, r, deck) {
  pv.copy(p).project(camera);
  var sx = (pv.x * 0.5 + 0.5) * w, sy = (-pv.y * 0.5 + 0.5) * h;
  if (pv.z > 1 || deck <= 0 || sx < r.x0 || sx > r.x1 || sy < r.y0 - 30 || sy > r.y1 + 40) { e.style.display = 'none'; return; }
  e.style.display = ''; e.style.left = sx + 'px'; e.style.top = sy + 'px'; e.style.opacity = deck;
}
function kleinBild(w, h) {
  var r = bereich(w, h), narrow = w < 1000, karte = narrow && (selected || (SZ.el && SZ.el.classList.contains('show') && !SZ.el.classList.contains('weg') && !SZ.el.classList.contains('min')));
  ZUB.syn.forEach(function (z, i) { setzeKlein(synLab[i], z.labP, w, h, r, !showLabels || karte || aktiv > 1 || (w < 1000 && aktiv === 0) || quiz ? 0 : (S.syn[z.id] ? 1 : 0.35)); });
  kreuze.forEach(function (e, i) {
    var f = sim.fizz[i], alter = f ? sim.T - f.t : 9;
    if (alter > 1.2) { e.style.display = 'none'; return; }
    var p = ZUB.kurve.getPointAt(uSim(f.j + 0.5)); p.z += 0.5;
    setzeKlein(e, p, w, h, r, karte ? 0 : 1 - alter / 1.2);
  });
}

/* =====================================================================
   6. Erregungsleitung im Bild: zufuehrende Fasern, Wellen zum Axonhuegel, Signalpunkte, Botenstoff, rote Blutkoerperchen (nur aus Uhr und Index)
   ===================================================================== */
var ZUB = { syn: [], punkte: [], spruenge: [] };
var SPITZE = 0.34, BOGEN_N = 40, OBEN = v3(0, 1, 0);
var STM = new THREE.Matrix4(), STQ = new THREE.Quaternion(), STQ2 = new THREE.Quaternion(), STV = new THREE.Vector3(), STS = new THREE.Vector3(), Y1 = new THREE.Vector3(0, 1, 0);
function dynamisch(o) { o.userData.teilchen = true; o.userData.noexport = true; o.raycast = function () {}; return o; }
function zubehoer() {
  var gKn = new THREE.SphereGeometry(1, 20, 14), gPu = new THREE.SphereGeometry(0.11, 12, 8);
  synapsen().forEach(function (d) {
    var mk = Kern.mat(d.farbe, { rough: 0.35, coat: 0.4 }, envTex), mf = Kern.mat(d.faserFarbe, { rough: 0.6 }, envTex);
    mk.emissive.copy(srgb(d.farbe)).multiplyScalar(0.25); mk.transparent = true; mf.transparent = true;
    var knopf = new THREE.Mesh(gKn, mk);
    knopf.position.copy(d.p); knopf.quaternion.setFromUnitVectors(Y1, d.n); knopf.scale.copy(d.mass);
    var faser = new THREE.Mesh(d.faserGeo, mf);
    var puls = dynamisch(new THREE.Mesh(gPu, new THREE.MeshBasicMaterial({ color: srgb(0xF7C518) }))); puls.visible = false;
    [knopf, faser].forEach(dynamisch);
    root.add(knopf, faser, puls);
    ZUB.syn.push({ id: d.id, t: d.t, knopf: knopf, faser: faser, puls: puls, cu: d.cu, p: d.p, weg: d.weg, labP: d.p.clone().addScaledVector(d.n, 0.36).addScaledVector(d.seite, -0.3) });
  });
  /* Signalpunkte auf dem Axon und den Aesten */
  var gK = new THREE.SphereGeometry(0.17, 14, 10), gH = new THREE.SphereGeometry(0.56, 18, 12);
  var mKern = new THREE.MeshBasicMaterial({ color: srgb(0xFFE27A) }), mHof = new THREE.MeshBasicMaterial({ color: srgb(0xF7C518), transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending });
  for (var i = 0; i < 18; i++) {
    var gr = new THREE.Group(), k1 = dynamisch(new THREE.Mesh(gK, mKern)), k2 = dynamisch(new THREE.Mesh(gH, mHof)); k2.renderOrder = 9;
    gr.add(k1, k2); gr.visible = false; dynamisch(gr); root.add(gr); ZUB.punkte.push(gr);
  }
  ZUB.kurve = axonKurve(); ZUB.aeste = [new THREE.CatmullRomCurve3(astPunkte(0)), new THREE.CatmullRomCurve3(astPunkte(1))];
  /* Spruenge: je Scheide ein gebogener Pfeil von Schnuerring zu Schnuerring, unterhalb der Scheiden (oben setzen die Fortsaetze des Oligodendrozyten an) */
  var gSp = new THREE.ConeGeometry(0.15, SPITZE, 16);
  for (i = 0; i < 7; i++) {
    var ua = uSim(NODES[i] + 0.5), ue = uSim(NODES[i + 1] + 0.5), pp = [], j;
    for (j = 0; j <= 12; j++) {
      var tg = ZUB.kurve.getTangentAt(ua + (ue - ua) * j / 12), q = ZUB.kurve.getPointAt(ua + (ue - ua) * j / 12);
      pp.push(q.addScaledVector(v3(tg.y, -tg.x, 0.45).normalize(), 0.36 + 0.42 * Math.pow(Math.sin(PI * j / 12), 0.75)));
    }
    var cb = new THREE.CatmullRomCurve3(pp), ms = new THREE.MeshBasicMaterial({ color: srgb(0xF7C518), transparent: true });
    var bogen = dynamisch(new THREE.Mesh(new THREE.TubeGeometry(cb, BOGEN_N, 0.05, 8), ms)), kopf = dynamisch(new THREE.Mesh(gSp, ms)), gs = dynamisch(new THREE.Group());
    gs.add(bogen, kopf); gs.visible = false; root.add(gs);
    ZUB.spruenge.push({ g: gs, bogen: bogen, kopf: kopf, m: ms, cu: cb, len: cb.getLength() });
  }
  /* Botenstoff im Spalt */
  var mb = Kern.mat(0x2E8B57, { rough: 0.3 }, envTex); mb.emissive.copy(srgb(0x6BE39A)).multiplyScalar(0.55);
  ZUB.boten = dynamisch(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 7), mb, 24));
  /* rote Blutkoerperchen in der Kapillare */
  var mr = mat('blut'); mr.emissive.copy(srgb(0x5A0E0A)).multiplyScalar(0.5);
  ZUB.blut = dynamisch(new THREE.InstancedMesh(blutGeo(), mr, 30)); ZUB.kap = kurvePkt(KAP_P);
  ZUB.gruppeUmg = new THREE.Group(); ZUB.gruppeUmg.add(ZUB.blut); root.add(ZUB.gruppeUmg);
  [ZUB.boten, ZUB.blut].forEach(function (im) { im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; });
  root.add(ZUB.boten);
  tris.gesamt += anz(ZUB.blut.geometry) * ZUB.blut.count + anz(ZUB.boten.geometry) * ZUB.boten.count;
  kleinAnlegen();
}
function lage(kurve, p) {   /* Punkt entlang einer Folge von Punkten, p = 0..1 */
  var n = kurve.length - 1, x = clamp(p, 0, 1) * n, i = Math.min(n - 1, Math.floor(x));
  return STV.copy(kurve[i]).lerp(kurve[i + 1], x - i);
}
var protoNr = -1, blutZeit = 0;
function farbenBild() {
  var d = TX.image.data, i, g = anim.tot, grau = [122, 124, 128], neu = false;
  var setze = function (i, c, a) {
    c = g > 0 ? mischen(c, grau, g) : c;
    var j = 4 * i, w = Math.round(a * 255);
    if (d[j] !== c[0] || d[j + 1] !== c[1] || d[j + 2] !== c[2] || d[j + 3] !== w) { d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = w; neu = true; }
  };
  for (i = 0; i < N; i++) { var u = sim.compU(i); setze(i, colU(u), clamp(u, 0, 1)); }
  var bs = sim.T - sim.termT, bu = bs >= 0 && bs < 0.6 ? Math.max(0, 1 - bs / 0.5) * 0.9 : 0;
  bu = Math.max(bu, sim.btxL * 0.55);
  setze(N, colU(bu), bu); setze(N + 1, colU(bu), bu);
  if (neu) TX.needsUpdate = true;
}
function dynamikBild() {
  var T = sim.T, i, np = 0;
  farbenBild();
  RINGE.forEach(function (r, q) { var s = T - (sim.nodeFlash[SCHNUER[q]] === undefined ? -99 : sim.nodeFlash[SCHNUER[q]]); r.blitz.value = s >= 0 && s < 0.2 && S.myelin ? 1 - s / 0.2 : 0; });
  /* Signalpunkte: mit Myelin leuchtet das Signal nur an den Schnuerringen auf und springt (Pfeile); ohne oder bei zerstoertem Myelin kriecht es am Axon entlang */
  var punkt = function (p, gr) { if (np >= ZUB.punkte.length) return; var o = ZUB.punkte[np++]; o.position.copy(p); o.scale.setScalar(gr || 0.68); o.visible = true; };
  var dmg = S.myelin ? MSPAT[S.ms] : ZERO, springt = function (k) { return S.myelin && dmg[k] < 2; };
  for (i = 1; i < N; i++) {
    var c = sim.comp[i], ab = NODESET.has(i) ? NODES.indexOf(i) - 1 : inOf(i);
    if (c.pendT === Infinity || springt(ab)) continue;
    var f = clamp(1 - (c.pendT - T) / sim.weg(i), 0, 1);
    punkt(ZUB.kurve.getPointAt(Math.min(1, uSim(i - 0.5 + f))));
  }
  NODES.forEach(function (n, k) {
    var s = T - (sim.nodeFlash[n] === undefined ? -99 : sim.nodeFlash[n]);
    if (S.myelin && s >= 0 && s < 0.22) punkt(ZUB.kurve.getPointAt(uSim(n + 0.5)), 0.85 - 1.6 * s);
    var P = ZUB.spruenge[k]; if (!P) return;
    var c1 = sim.comp[n + 1], dauer = 0, j;
    for (j = n + 1; j <= NODES[k + 1]; j++) dauer += sim.weg(j);
    P.g.visible = springt(k) && s >= 0 && s < dauer + 0.45 && (c1.pendT !== Infinity || c1.last >= T - s);   /* faellt das Signal hier aus, gibt es keinen Pfeil */
    if (!P.g.visible) return;
    var vorn = Math.max(SPITZE / P.len, clamp(s / dauer, 0, 1)), hinten = vorn - SPITZE / P.len;
    P.bogen.geometry.setDrawRange(0, Math.round(hinten * BOGEN_N) * 48);
    P.kopf.quaternion.setFromUnitVectors(OBEN, P.cu.getTangentAt(vorn - 0.5 * SPITZE / P.len));
    P.kopf.position.copy(P.cu.getPointAt(vorn - 0.5 * SPITZE / P.len));
    P.m.opacity = 1 - clamp((s - dauer - 0.1) / 0.35, 0, 1);
  });
  var bs = T - sim.termT;
  if (bs >= 0 && bs < 0.12) ZUB.aeste.forEach(function (a) { punkt(a.getPointAt(bs / 0.12)); });
  for (i = np; i < ZUB.punkte.length; i++) ZUB.punkte[i].visible = false;
  /* zufuehrende Fasern und Wellen ueber Dendrit und Zellkoerper */
  ZUB.syn.forEach(function (z, k) {
    var s = sim.SYN[k], an = S.syn[z.id];
    z.knopf.material.opacity = an ? 1 : 0.35; z.faser.material.opacity = an ? 0.95 : 0.35;
    var fl = T - s.flashT, gross = fl >= 0 && fl < 0.25;
    z.knopf.material.emissive.copy(srgb(z.t === 'e' ? 0x2E8B57 : 0x7D4FA8)).multiplyScalar(gross ? 1.3 : 0.25);
    z.puls.visible = s.pulseT >= 0;
    if (s.pulseT >= 0) z.puls.position.copy(z.cu.getPointAt(clamp((T - s.pulseT) / PULSE, 0, 1)));
    var w = U.wp.value[k];
    if (s.pspT >= 0) { var p = lage(z.weg, (T - s.pspT) / PSPD); w.set(p.x, p.y, p.z, 1); } else w.w = 0;
  });
  /* Botenstoff durch den Spalt, danach leuchtet das Folgeneuron orange */
  var rs = T - sim.synOutT, da = rs >= 0 && rs < 0.45;
  ZUB.boten.visible = da;
  if (da) {
    for (i = 0; i < ZUB.boten.count; i++) {
      var kn = i % 2, ri = V(KNOPF_D[kn][0], KNOPF_D[kn][1], KNOPF_D[kn][2]), q1 = V(0, 0, 1).cross(ri).normalize(), a = 2.4 * i, rr = 0.3 * Math.sqrt(hash(i * 3 + 1));
      var vor = 0.2 + 0.42 * clamp(rs / 0.3 - 0.3 * hash(i), 0, 1), sz = 0.052 * (1 - sstep(0.3, 0.45, rs));
      STV.set(KNOPF[kn][0], KNOPF[kn][1], KNOPF[kn][2]).addScaledVector(ri, vor).addScaledVector(q1, rr * Math.cos(a));
      STV.z += rr * Math.sin(a);
      STM.makeScale(sz, sz, sz); STM.setPosition(STV.x, STV.y, STV.z); ZUB.boten.setMatrixAt(i, STM);
    }
    ZUB.boten.instanceMatrix.needsUpdate = true;
  }
  var fs = T - sim.folgeT, fk = fs >= 0 && fs < 0.8 ? 0.55 * (1 - fs / 0.8) : 0;
  FOLGE_MAT.emissive.copy(FOLGE_MAT.userData.baseEmissive).add(srgb(0xF0963C).multiplyScalar(fk)).add(brass.clone().multiplyScalar(selected === 'folgeneuron' || leuchtet('folgeneuron') ? 0.28 : 0));
  /* rote Blutkoerperchen: stehen beim Schlaganfall */
  blutSetzen(ZUB.blut, ZUB.kap, blutZeit);
}
function leuchtet(id) { return !!((wege && wege.leucht.indexOf(id) >= 0) || (quiz && quiz.wait && quiz.target === id)); }

/* ---------- Anzeige: Spannung am Axonhügel, Protokoll am Folgeneuron ---------- */
var NS = 'http://www.w3.org/2000/svg';
function sv(tag, a, p, text) { var e = document.createElementNS(NS, tag), k; for (k in a) e.setAttribute(k, a[k]); if (text !== undefined) e.textContent = text; if (p) p.appendChild(e); return e; }
var PNAME = { ok: 'angekommen', late: 'verspätet', fail: 'ausgefallen', pend: 'unterwegs' };
function protoIcon(type, p) {
  var s = sv('svg', { viewBox: '-7 -7 14 14', 'class': 'pi', role: 'img', 'aria-label': PNAME[type] }, p);
  if (type === 'ok') sv('circle', { r: 5.5, fill: '#3fbf77' }, s);
  else if (type === 'late') { sv('circle', { r: 5, fill: 'none', stroke: '#e8a93a', 'stroke-width': 1.6 }, s); sv('path', { d: 'M0,-5 A5,5 0 0 1 0,5 Z', fill: '#e8a93a' }, s); }
  else if (type === 'fail') sv('path', { d: 'M-4.5,-4.5 L4.5,4.5 M4.5,-4.5 L-4.5,4.5', stroke: '#f0645a', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, s);
  else sv('circle', { r: 4.5, fill: 'none', stroke: '#8da7b1', 'stroke-width': 1.6 }, s);
  return s;
}
var GAU = (function () {
  var v = document.querySelector('#mess .m-v'), h = document.querySelector('#mess .m-h');
  var y = function (u) { return 3 + (gaugeY(u) - 40) * 0.62; }, x = function (u) { return 130 - gaugeY(u) + 7; };
  sv('rect', { x: 50, y: 2, width: 14, height: 58, rx: 3, 'class': 'bg' }, v);
  var bv = sv('rect', { x: 51, y: 40, width: 12, height: 19, fill: '#6aa5c4' }, v);
  sv('line', { x1: 45, y1: y(1), x2: 69, y2: y(1), 'class': 'th' }, v); sv('text', { x: 43, y: y(1) + 3, 'text-anchor': 'end', 'class': 'th' }, v, 'Schwelle');
  sv('line', { x1: 47, y1: y(0), x2: 67, y2: y(0), 'class': 'ru' }, v); sv('text', { x: 43, y: y(0) + 3, 'text-anchor': 'end', 'class': 'ru' }, v, 'Ruhe');
  sv('rect', { x: 6, y: 1, width: 92, height: 10, rx: 2, 'class': 'bg' }, h);
  var bh = sv('rect', { x: 7, y: 2, width: 20, height: 8, fill: '#6aa5c4' }, h);
  sv('line', { x1: x(1), y1: 0, x2: x(1), y2: 13, 'class': 'th' }, h); sv('text', { x: x(1), y: 21, 'text-anchor': 'middle', 'class': 'th' }, h, 'Schwelle');
  sv('line', { x1: x(0), y1: 0, x2: x(0), y2: 13, 'class': 'ru' }, h); sv('text', { x: x(0), y: 21, 'text-anchor': 'middle', 'class': 'ru' }, h, 'Ruhe');
  var P = $('protoLeg'); ['ok', 'late', 'fail'].forEach(function (t) { var s = document.createElement('span'); P.appendChild(s); protoIcon(t, s).setAttribute('aria-hidden', 'true'); s.appendChild(document.createTextNode(PNAME[t])); });
  var alt = null;
  return function () {
    var u = sim.spannung(), gy = gaugeY(u), c = u >= 1 ? '#e0963d' : (u < 0 ? '#9a6fc4' : '#6aa5c4'), k = gy.toFixed(1) + c;
    if (k === alt) return; alt = k;
    var yv = 3 + (gy - 40) * 0.62; bv.setAttribute('y', yv.toFixed(1)); bv.setAttribute('height', Math.max(0, 59 - yv).toFixed(1)); bv.setAttribute('fill', c);
    bh.setAttribute('width', Math.max(0, 130 - gy).toFixed(1)); bh.setAttribute('fill', c);
  };
})();
function anzeigeBild() {
  GAU();
  if (protoNr === sim.protoNr) return;
  protoNr = sim.protoNr;
  var P = $('proto'); P.textContent = '';
  if (!sim.proto.length) { var s = document.createElement('span'); s.textContent = '–'; P.appendChild(s); return; }
  sim.proto.forEach(function (p) { protoIcon(p.st, P); });
}

/* =====================================================================
   6b. Krankheitsbilder in der Nervenzelle: weich ueberblendet. Entmarkung je Scheide (duenn und fleckig bzw. weg), Reste, gerötete Umgebung und Abwehrzellen (diese Objekte
   erst bei der ersten Wahl, msBauen), Schlaganfall (bedroht: blass, Blutkoerperchen stehen; abgestorben: erst geschwollen, dann grau, Dendriten perlschnurartig, Kern klein
   und dunkel, Axon und Scheiden mit Luecken). Methylprednisolon: Rötung und Abwehrzellen auf 20 %. Ocrelizumab: keine Abwehrzellen, keine Rötung.
   ===================================================================== */
var anim = { bedroht: 0, totT: 0, tot: 0, rot: 0, abwehr: 0, reste: [0, 0, 0, 0, 0, 0, 0] };
var MSG = null;
var HERDE = [1, 3, 5];
function msBauen() {
  if (MSG || abgebaut) return;
  var cu = axonKurve();
  MSG = { g: new THREE.Group(), rot: [], reste: [], zellen: [] };
  root.add(MSG.g);
  var gr = new THREE.SphereGeometry(1, 24, 16);
  HERDE.forEach(function (k) {
    var mr = new THREE.MeshBasicMaterial({ color: srgb(0xE0483A), transparent: true, opacity: 0, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending });
    var innen = new THREE.MeshBasicMaterial({ color: srgb(0xE0483A), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    var u = uSim(mitteAbschnitt(k)), p = cu.getPointAt(u), tg = cu.getTangentAt(u), q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), tg);
    [[mr, 1], [innen, 0.72]].forEach(function (e) {
      var m = dynamisch(new THREE.Mesh(gr, e[0])); m.position.copy(p); m.quaternion.copy(q); m.scale.set(0.78 * e[1], 0.66 * e[1], 0.66 * e[1]); m.renderOrder = 10; MSG.g.add(m);
    });
    MSG.rot.push({ k: k, mats: [mr, innen] });
    /* Reste der Scheide: einige Schalenstuecke */
    var b = bauplan(), n = 8;
    [[0.04, 0.24, -0.6, 0.9], [0.5, 0.66, 1.6, 2.9], [0.2, 0.36, 3.6, 4.8], [0.74, 0.92, -1.5, -0.2], [0.82, 0.96, 2.2, 3.1]].forEach(function (f, j) {
      var u0 = uSim(8 * k + 1), u1 = uSim(8 * k + 8), pts = punkte(cu, u0 + (u1 - u0) * f[0], u0 + (u1 - u0) * f[1], n);
      sweep(b, pts, function (t) { return 0.27 + 0.1 * Math.sin(PI * t) * (0.6 + 0.4 * hash(k + j)); }, 8, [f[2], f[3]]);
    });
    var mm = Kern.mat(0xF4EBD6, { rough: 0.6, side: THREE.DoubleSide, opacity: 0.99 }, envTex); mm.transparent = true; mm.depthWrite = true;
    var re = new THREE.Mesh(planGeo(b), mm); re.name = 'Myelinreste'; re.userData.sid = 'myelin'; re.userData.noexport = true; MSG.g.add(re);
    MSG.reste.push({ k: k, mesh: re });
  });
  /* Abwehrzellen: 6 am ersten Herd, je 2 an den weiteren */
  var mz = Kern.mat(0x9B6FD0, { rough: 0.45, coat: 0.3 }, envTex); mz.emissive.copy(srgb(0x4A2A78)).multiplyScalar(0.55);
  var zg = new THREE.SphereGeometry(1, 16, 12), pa = zg.attributes.position, i, v = V(0, 0, 0);
  for (i = 0; i < pa.count; i++) { v.set(pa.getX(i), pa.getY(i), pa.getZ(i)); v.multiplyScalar(1 + 0.14 * Math.sin(5 * v.x + 1) * Math.sin(5 * v.y) * Math.sin(5 * v.z + 2)); pa.setXYZ(i, v.x, v.y, v.z); }
  zg.computeVertexNormals();
  var lagen = [[1, 0.3, 0.72, 0.3], [1, 0.62, -0.62, 0.42], [1, 0.8, 0.35, 0.66], [1, 0.12, -0.4, 0.66], [1, 0.5, 0.85, -0.2], [1, 0.95, -0.7, 0.1], [3, 0.3, 0.7, 0.35], [3, 0.7, -0.65, 0.4], [5, 0.35, 0.68, 0.35], [5, 0.75, -0.7, 0.3]];
  lagen.forEach(function (l, j) {
    var u0 = uSim(8 * l[0] + 1), u1 = uSim(8 * l[0] + 8), u = u0 + (u1 - u0) * l[1], p = cu.getPointAt(u), tg = cu.getTangentAt(u);
    var q = V(0, 0, 1).cross(tg).normalize();
    p.addScaledVector(q, l[2]).add(V(0, 0, l[3]));
    var m = new THREE.Mesh(zg, mz); m.position.copy(p); m.userData.noexport = true; m.userData.teilchen = true; m.raycast = function () {}; MSG.g.add(m);
    MSG.zellen.push({ mesh: m, k: l[0], r: 0.14 + 0.035 * hash(j * 5), p: p.clone(), j: j });
  });
}
function auf(wert, ziel, dt, dauer) { return wert + Math.max(-dt / dauer, Math.min(dt / dauer, ziel - wert)); }
function krankSchritt(dt, sofort) {
  var d = sofort ? 1e9 : dt, pat = MSPAT[S.ms], geaendert = false;
  SCHEIDEN.forEach(function (s, k) {
    var thin = S.myelin && pat[k] === 1 ? 1 : 0, gone = !S.myelin || pat[k] === 2 ? 1 : 0, t0 = s.thin, g0 = s.gone;
    s.thin = auf(s.thin, thin, d, 1.2); s.gone = auf(s.gone, gone, d, 1.2);
    anim.reste[k] = auf(anim.reste[k], S.myelin && pat[k] === 2 ? 1 : 0, d, 1.2);
    s.rad.value = 1 - 0.3 * s.thin - 0.42 * s.gone;
    s.weg.value = Math.min(1.02, 0.34 * s.thin + 1.02 * s.gone + 0.4 * anim.tot);
    if (s.thin !== t0 || s.gone !== g0) geaendert = true;
  });
  var aktivMs = S.ms >= 2 && S.myelin, faktor = SZ.aktiv === 'methylpred' ? 0.2 : (SZ.aktiv === 'ocrelizumab' ? 0 : 1);
  var rotZiel = S.myelin && S.ms ? (aktivMs ? 1 : 0) * faktor : 0;
  var r0 = anim.rot, a0 = anim.abwehr;
  anim.rot = auf(anim.rot, rotZiel, d, 1.5); anim.abwehr = auf(anim.abwehr, aktivMs ? faktor : 0, d, 1.5);
  if ((S.ms && S.myelin) && !MSG) msBauen();
  if (MSG) {
    MSG.rot.forEach(function (h) {
      var st = pat[h.k] === 2 ? 1 : (pat[h.k] === 1 ? 0.45 : 0);
      h.st = auf(h.st || 0, st, d, 1.2);
      h.mats.forEach(function (m, i) { m.opacity = anim.rot * h.st * (i ? 0.16 : 0.3); });
    });
    MSG.reste.forEach(function (e) { var a = anim.reste[e.k]; e.mesh.visible = a > 0.01 && enabled.myelin; e.mesh.material.opacity = Math.min(0.99, a) * (1 - 0.5 * anim.tot); });
    MSG.zellen.forEach(function (z) {
      /* 6 Zellen am ersten Herd, je 2 an den weiteren; bei Methylprednisolon (abwehr 0.2) bleibt etwa ein Fuenftel */
      var nr = z.k === 1 ? z.j : (z.j - 6) % 2, voll = z.k === 1 ? 6 : 2;
      var s = z.r * sstep(nr, nr + 0.9, anim.reste[z.k] * anim.abwehr * voll);
      z.mesh.visible = s > 0.005; z.mesh.scale.setScalar(Math.max(0.0001, s));
      z.mesh.position.set(z.p.x + 0.04 * Math.sin(clockBild * 0.9 + z.j * 2.1), z.p.y + 0.04 * Math.cos(clockBild * 0.7 + z.j), z.p.z);
    });
  }
  if (anim.rot !== r0 || anim.abwehr !== a0) geaendert = true;
  /* Schlaganfall */
  var b0 = anim.bedroht, t0 = anim.totT;
  anim.bedroht = auf(anim.bedroht, S.zustand ? 1 : 0, d, 2.5); anim.totT = auf(anim.totT, S.zustand === 2 ? 1 : 0, d, 2.5);
  var z = anim.totT;
  anim.tot = sstep(0.3, 0.75, z);
  if (anim.bedroht !== b0 || z !== t0 || sofort) {
    geaendert = true;
    U.blass.value = anim.bedroht * (1 - anim.tot);
    U.schwell.value = sstep(0, 0.4, z);
    U.grau.value = anim.tot;
    U.perl.value = sstep(0.45, 1, z);
    AXON_U.weg.value = 0.36 * sstep(0.55, 1, z);
    AXON_U.rad.value = 1 - 0.12 * sstep(0.55, 1, z);
    var ks = 1 - 0.42 * sstep(0.35, 0.9, z);
    KERNE.forEach(function (m) {
      m.scale.setScalar(ks);
      if (!m.userData.farbe) m.userData.farbe = m.material.color.clone();
      m.material.color.copy(m.userData.farbe).lerp(srgb(0x241C22), sstep(0.35, 0.9, z));
    });
  }
  if (geaendert || sofort) SCHEIDEN.forEach(function (s) { s.mesh.visible = enabled.myelin && s.gone < 0.998; });
}

/* =====================================================================
   7. Renderschleife, Aufbau, Abbau
   ===================================================================== */
var t0 = performance.now(), last = t0;
var kamAlt = { near: camera.near, far: camera.far };
var playing = true, speed = TEMPI[2], rest = 0, clockBild = 0;
function weiter(dt) {   /* dt = Zeit der Simulation in Sekunden: feste Schritte von DT */
  rest += dt;
  while (rest >= DT - 1e-9) { sim.step(DT); rest -= DT; }
}
$('bPlay').onclick = function () {
  playing = !playing;
  this.textContent = playing ? 'Pause' : 'Abspielen';
  this.classList.toggle('on', playing);
};
[['bS0', TEMPI[0]], ['bS1', TEMPI[2]], ['bS2', TEMPI[3]]].forEach(function (b) {
  $(b[0]).onclick = function () {
    speed = b[1];
    ['bS0', 'bS1', 'bS2'].forEach(function (id) { $(id).classList.remove('on'); });
    this.classList.add('on');
  };
});
function alles() { dynamikBild(); anzeigeBild(); kleinBild(window.innerWidth, window.innerHeight); }
function stand(t) {   /* Simulation von vorn bis zur Zeit t rechnen und anhalten */
  sim.reset(); rest = 0; blutZeit = 0; clockBild = 0;
  var n = Math.round(t / DT), i;
  for (i = 0; i < n; i++) sim.step(DT);
  if (S.zustand === 0) blutZeit = t;
  clockBild = t;
  playing = false; $('bPlay').textContent = 'Abspielen'; $('bPlay').classList.remove('on');
  krankSchritt(0, true); protoNr = -1; alles(); lv++;
}
var App = window.NeuronApp = { ready: false, aufbauMs: 0, waehle: setSelected, gehe: gehe, durchsicht: durchsicht, ansicht: ansicht, dreiecke: tris, treffer: trefferAn,
  szenario: function (id) { SZ.direkt(id || null); krankSchritt(0, true); lv++; },
  tippe: function (id) { if (wege) wegeAntwort(id, [id]); else if (quiz) quizAntwort(id, [id]); },
  wege: function () { return wege && { weg: wege.nr + 1, station: wege.st, n: wege.n, ok: wege.ok, fehl: wege.fehl, liste: wege.liste.slice(), fertig: wege.fertig, leucht: wege.leucht.slice(), ausschnitt: aktiv }; },
  quiz: function () { return quiz && { ziel: quiz.target, n: quiz.n, ok: quiz.ok }; },
  zustand: function () { return JSON.parse(JSON.stringify(Object.assign({ aktiv: SZ.aktiv, speed: speed, playing: playing, ausschnitt: aktiv }, S))); },
  setze: function (name, wert) {
    if (name === 'ms') msWahl(wert); else if (name === 'myelin') setMyelin(!!wert); else if (name === 'syn') Object.assign(S.syn, wert);
    else if (name === 'umgebung') umgebungSetzen(!!wert); else if (name in S) S[name] = wert; else return;
    bedienungZeigen(); krankSchritt(0, true); lv++;
  },
  sim: function () { return { T: sim.T, Vh: sim.Vh, spannung: sim.spannung(), uhr: clockBild, proto: sim.proto.map(function (p) { return { id: p.id, st: p.st }; }) }; },
  stand: stand,
  schema: function (was, wert) { if (was === 'zu') SCH.zu(); else if (was === 'lupe') SCH.oeffne(wert); else if (was === 'rennen') { SCH.rennen(wert[0]); SCH.rennBild(wert[1]); } else if (was) SCH.setze(was, wert); return { offen: SCH.offen, art: SCH.art, ort: SCH.ort, szene: SCH.szene, phase: SCH.phase, mittel: SCH.mittel }; },
  zeige: voreinstellung,
  schlaganfall: function (z) { setZustand(z); krankSchritt(0, true); lv++; },
  teilchen: function () {
    var M = new THREE.Matrix4(), p = V(0, 0, 0), out = [];
    ZUB.punkte.forEach(function (o, i) { if (o.visible) out.push({ art: 'signal', i: i, p: o.position.toArray() }); });
    for (var i = 0; i < ZUB.blut.count; i++) { ZUB.blut.getMatrixAt(i, M); p.setFromMatrixPosition(M); out.push({ art: 'blut', i: i, p: p.toArray() }); }
    return out;
  }
};
var bereitMerker = false;
function loop(now) {
  var dt = Math.min(0.05, (now - last) / 1000); last = now;
  var neuBereit = false;
  if (bereitMerker && !App.ready) { bereitMerker = false; neuBereit = true; root.visible = true; App.aufbauMs = Math.round(performance.now() - t0); App.ready = true; }
  SZ.schritt(dt);
  if (ZUB.blut) {
    if (App.ready && !neuBereit && playing) {
      weiter(dt * speed);
      clockBild += dt * speed;
      blutZeit += dt * speed * (1 - anim.bedroht);
    }
    krankSchritt(dt);
    alles();
    if (SCH && App.ready) { SCH.bild(dt); SCH.rennBild(playing && !neuBereit ? dt * speed : 0); }
  }
  if (App.ready) kartenAnpassen();
  if (orbit.anim) orbit.anim = Kern.fahrtSchritt(view, orbit.anim, now);
  Kern.kamera(camera, view);
  if (!(schemaAn() && window.innerWidth <= 1000)) renderer.render(scene, camera);   /* Handy: das Schema ersetzt das 3D-Bild */
  ringBild(window.innerWidth, window.innerHeight);
  sichtPruefen(now, window.innerWidth, window.innerHeight);
  layoutLabels(window.innerWidth, window.innerHeight);
}
organ.bild = loop; organ.groesse = groesse;

/* Organ vollstaendig wegraeumen (Rahmen-Objekte bleiben) */
organ.abbauen = function () {
  abgebaut = true;
  SZ.abbauen();
  clearTimeout(quizT); clearTimeout(wegeT);
  document.body.classList.remove('ueben', 'schema-an');
  clearTimeout(Kern.toast._t);
  canvas.removeEventListener('click', canvasKlick);
  orbit.loesen();
  wzEnde();
  scene.children.filter(function (o) { return !o.isLight; }).forEach(function (o) { Kern.entsorgen(o, envTex); });
  TX.dispose();
  camera.clearViewOffset();
  camera.near = kamAlt.near; camera.far = kamAlt.far; camera.updateProjectionMatrix();
  Object.keys(LAB).forEach(function (id) { var b = LAB[id]; [b.el, b.ln, b.dot].forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); });
  synLab.concat(kreuze).forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
  labelBox.style.display = ''; leaderSvg.style.display = '';
  umg.bereich.innerHTML = '';
  $('bootBar').style.width = ''; $('bootSt').textContent = '';
  var tt = $('toast'); tt.classList.remove('show'); tt.innerHTML = '';
  delete window.NeuronApp;
};
setSelected(null);
bedienungZeigen();
return bauen().then(function () { return Kern.formLaden('neuronschema'); }).then(function (form) {
  if (abgebaut) return;
  SCH = form.anlegen({ S: S, sim: sim, uhr: function () { return clockBild; }, schmal: function () { return window.innerWidth <= 1000; }, beimWechsel: schemaWechsel });
  SCH.wettlauf($('race'));
  applyVisibility();
  applyLook();
  setSelected(selected);
  krankSchritt(0, true);
  /* Uebergabe aus dem Gehirn (Kern.Szenarien.wahl.neuron = { zustand, betroffen }); der Merker bleibt fuer den Rueckweg stehen */
  var wahl = Kern.Szenarien.wahl.neuron;
  if (umg.von === 'gehirn' && wahl) {
    if (wahl.betroffen === true) { SZ.direkt('schlaganfall'); setZustand(wahl.zustand === 2 ? 2 : (wahl.zustand === 0 ? 0 : 1)); krankSchritt(0, true); }
    else if (wahl.betroffen === false) Kern.toast(SATZ_NICHT_BETROFFEN);
  }
  bereitMerker = true;
}).catch(function (e) { if (abgebaut) return; console.error(e); $('bootSt').textContent = 'Fehler beim Aufbau: ' + e.message; });
}
Kern.organ('neuron', organ);
})();
