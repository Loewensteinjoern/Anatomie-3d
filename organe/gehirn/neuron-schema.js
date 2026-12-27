/* =====================================================================
   Neuron - Schema: Lupe an sechs Orten, Wirkort (Synapse je Botenstoff, Schmerzbahn), Wettlauf
   Klassisches Skript (kein Modul). Form 'neuronschema': organe/gehirn/neuron.js laedt sie in aufbauen; nur vom Neuron aus erreichbar.
   anlegen(o) baut das Schema in die Tafel #schema und liefert { offen, art, ort, oeffne, zu, szenario, bild, ... }.
   o = { S, sim, uhr(), schmal(), beimWechsel() }: Schalter und Simulation gehoeren neuron.js, hier wird nur gelesen.
   Lupe, Kurve, Phasen und Wettlauf nach Joerns Datei neuron-reizleitung.html 1.0 (Zeiten, Formen und Texte unveraendert). Abweichungen:
   Farben der App, Schaufelrad mit geraden Schaufeln, Wettlauf ohne Zufall (leicht verspaetet, mittel im Wechsel verspaetet und Ausfall, schwer Ausfall).
   Kein Math.random; alle Teilchen folgen aus Uhr und Index.
   ===================================================================== */
(function () {
'use strict';
var NS = 'http://www.w3.org/2000/svg';
var INK = '#E7EFF0', MATT = '#8DA7B1', DUNKEL = '#14222A', AUSSEN = '#10242C', BRASS = '#E0A94A';
var OBS = { hillock: 0, axon: 12, node: 32 };
var ORTE = [['e1', 'E1 +', 'Lupe auf erregende Synapse E1'], ['h1', 'H1 –', 'Lupe auf hemmende Synapse H1'], ['hillock', 'Axonhügel'], ['axon', 'Axon'], ['node', 'Schnürring'], ['synapse', 'Synapse']];
var PH_MEM = ['Ruhepotenzial', 'Depolarisation', 'Repolarisation', 'Hyperpolarisation'];
var PH_SYN = ['Signal kommt an', 'Ca²⁺-Einstrom', 'Ausschüttung', 'Bindung', 'Abbau / Wiederaufnahme'];
var PH_PASS = ['Strom fließt unter der Myelinscheide weiter'];

/* ---------- Helfer ---------- */
function sv(tag, a, p) { var e = document.createElementNS(NS, tag), k; for (k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
function h(tag, cls, txt, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined && txt !== null) e.textContent = txt; if (p) p.appendChild(e); return e; }
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function frac(x) { return x - Math.floor(x); }
function lerp(a, b, t) { return a + (b - a) * t; }
function streu(n) { return frac(Math.sin(n * 127.1 + 311.7) * 43758.5453); }
function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function setA(e, k, v) { var key = '_c_' + k; if (e[key] !== v) { e.setAttribute(k, v); e[key] = v; } }
function tr(e, x, y, extra) { setA(e, 'transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' + (extra || '')); }
function mkPath(pts) { var cum = [0], i; for (i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts: pts, cum: cum, len: cum[cum.length - 1] }; }
function along(P, p) {
  var d = clamp(p, 0, 1) * P.len, i = 1; while (i < P.cum.length - 1 && P.cum[i] < d) i++;
  var t = (d - P.cum[i - 1]) / ((P.cum[i] - P.cum[i - 1]) || 1);
  return [lerp(P.pts[i - 1][0], P.pts[i][0], t), lerp(P.pts[i - 1][1], P.pts[i][1], t)];
}
function ngon(n, r, dreh) { var s = [], i; for (i = 0; i < n; i++) { var a = (dreh || 0) + i * 2 * Math.PI / n; s.push((r * Math.sin(a)).toFixed(1) + ',' + (-r * Math.cos(a)).toFixed(1)); } return s.join(' '); }
function bolt(p, x, y, sc) {
  var g = sv('g', { transform: 'translate(' + x + ' ' + y + ')' + (sc ? ' scale(' + sc + ')' : ''), opacity: 0 }, p);
  sv('polygon', { points: '-3,-12 6,-12 1,-3 7,-3 -4,12 -1,1 -6,1', fill: '#f7c518', stroke: '#7a5200', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g); return g;
}
/* Teilchen: Ionen (gross, beschriftet) und Botenstoffe (klein, je eigene Form und Farbe); 'mittel' = Medikament */
function ion(kind, p) {
  var g = sv('g', { opacity: 0 }, p), t = function (y, gr, f, s) { sv('text', { y: y, 'text-anchor': 'middle', 'font-size': gr, 'font-weight': 700, fill: f }, g).textContent = s; };
  if (kind === 'na') { sv('circle', { r: 9.5, fill: '#f0a04b', stroke: '#8a4a0c', 'stroke-width': 1.3 }, g); t(3.5, 9.5, '#3a1d00', 'Na'); }
  else if (kind === 'k') { sv('rect', { x: -9, y: -9, width: 18, height: 18, rx: 4, fill: '#3b6fb6', stroke: '#1f3f6e', 'stroke-width': 1.3 }, g); t(4, 11, '#fff', 'K'); }
  else if (kind === 'ca') { sv('polygon', { points: '0,-11 11,0 0,11 -11,0', fill: '#d4a72c', stroke: '#7a5a00', 'stroke-width': 1.3 }, g); t(3.5, 9, '#3a2a00', 'Ca'); }
  else if (kind === 'cl') { sv('polygon', { points: '0,-11 11,8 -11,8', fill: '#2a9d8f', stroke: '#14574f', 'stroke-width': 1.3 }, g); t(5, 8.5, '#fff', 'Cl'); }
  else if (kind === 'glu') sv('circle', { r: 4.5, fill: '#2e8b57', stroke: '#b9f0cf', 'stroke-width': 1 }, g);
  else if (kind === 'gaba') sv('rect', { x: -4, y: -4, width: 8, height: 8, fill: '#8f5cc0', stroke: '#e3cdf7', 'stroke-width': 1 }, g);
  else if (kind === 'ser') sv('circle', { r: 4.5, fill: '#4f8fe0', stroke: '#d6e6fb', 'stroke-width': 1 }, g);
  else if (kind === 'nor') sv('polygon', { points: '0,-5.5 5.5,0 0,5.5 -5.5,0', fill: '#e0684f', stroke: '#ffd9cf', 'stroke-width': 1 }, g);
  else if (kind === 'dop') sv('polygon', { points: '0,-5.5 5.5,4 -5.5,4', fill: '#d9a21e', stroke: '#fff0c4', 'stroke-width': 1 }, g);
  else if (kind === 'ach') { sv('circle', { r: 4.8, fill: '#c8569b', stroke: '#fbd5ea', 'stroke-width': 1 }, g); sv('circle', { r: 1.5, fill: '#fff' }, g); }
  else if (kind === 'pg') sv('rect', { x: -3.6, y: -3.6, width: 7.2, height: 7.2, rx: 1.5, fill: '#ef6b57', stroke: '#ffd5cd', 'stroke-width': 1 }, g);
  else if (kind === 'alk') { sv('rect', { x: -5, y: -5, width: 10, height: 10, rx: 5, fill: '#c9e4ef', stroke: '#3b6f86', 'stroke-width': 1.5 }, g); sv('line', { x1: -2.5, y1: 0, x2: 2.5, y2: 0, stroke: '#3b6f86', 'stroke-width': 1.5 }, g); }
  else if (kind === 'mittel') sv('polygon', { points: ngon(6, 8.5), fill: BRASS, stroke: '#fff', 'stroke-width': 1.6 }, g);
  else if (kind === 'sig') bolt(g, 0, 0, 0.9).setAttribute('opacity', 1);
  else if (kind === 'amy') sv('path', { d: 'M-8,1 C-9,-6 -2,-9 1,-6 C6,-9 10,-2 7,2 C8,8 0,9 -2,6 C-6,8 -9,5 -8,1Z', fill: '#9a7f5c', stroke: '#e6d3b4', 'stroke-width': 1 }, g);
  return g;
}
/* Schaufelrad mit geraden Schaufeln (Joerns Rad ohne die abgeknickten Teile) */
function makeWheel(p, x, y, r) {
  var g = sv('g', { transform: 'translate(' + x + ' ' + y + ')' }, p), i;
  sv('circle', { r: r + 3, fill: 'none', stroke: '#8b6b45', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, g);
  var rot = sv('g', {}, g);
  for (i = 0; i < 6; i++) {
    sv('rect', { x: -1.5, y: -r, width: 3, height: r, fill: '#6b4f30', transform: 'rotate(' + i * 60 + ')' }, rot);
    sv('rect', { x: -4, y: -r, width: 8, height: r * 0.55, rx: 2.5, fill: i ? '#a8835a' : '#d8b07c', stroke: '#6b4f30', 'stroke-width': 1, transform: 'rotate(' + i * 60 + ')' }, rot);
  }
  sv('circle', { r: 7, fill: '#6b4f30', stroke: '#3d2b18', 'stroke-width': 1.5 }, rot);
  return { g: g, rot: rot, ang: 0, om: 0 };
}

/* =====================================================================
   Szenen am Wirkort (id des Krankheitsbilds oder Medikaments)
   Synapse: stoffe (ein oder zwei Botenstoffe), menge (Teilchen je Ausschuettung), leben (Verweildauer in Takten), signal 0..1 in der Folgezelle,
   weg ('auf' = Transporter, 'enzym', 'keiner'), zu (blockierte Transporter), bremse (Alpha-2 gezeigt / besetzt), rez (Rezeptoren besetzt), an (Mittel neben dem
   Botenstoff am Rezeptor), kanal (Mittel im Kanal), innen (Signalweg in der Zelle), fluss (Ionenstrom 0..1), blaeschen, plaques, balken (-1 Bremse .. 1 Gas).
   Schmerzbahn: laut = Staerke des Signals nach Gewebe, Nervenfaser, Rueckenmark, Gehirn; pg = Entzuendungsstoffe 0..1; ort = Wirkorte.
   ===================================================================== */
var NAMEN = { ser: 'Serotonin', nor: 'Noradrenalin', dop: 'Dopamin', gaba: 'GABA', glu: 'Glutamat', ach: 'Acetylcholin' };
var DEP = { stoffe: ['ser'], menge: 8, leben: 0.8, signal: 0.2, weg: 'auf', blaeschen: 5 };
var DEP2 = { stoffe: ['ser', 'nor'], menge: 8, leben: 0.8, signal: 0.2, weg: 'auf', blaeschen: 6 };
var SCHIZO = { stoffe: ['dop'], menge: 18, leben: 1.4, signal: 0.95, weg: 'auf', blaeschen: 8 };
var ANGST = { stoffe: ['gaba'], menge: 6, leben: 0.9, signal: 0.9, weg: 'auf', blaeschen: 5, fluss: 0.25 };
var ADHS = { stoffe: ['dop', 'nor'], menge: 8, leben: 0.6, signal: 0.2, weg: 'auf', blaeschen: 6 };
var ALZ = { stoffe: ['ach'], menge: 4, leben: 0.7, signal: 0.15, weg: 'enzym', blaeschen: 2, plaques: true };
var ENTZUG = { stoffe: ['gaba'], menge: 5, leben: 0.8, signal: 0.95, weg: 'auf', blaeschen: 4, fluss: 0.2, balken: 0.8 };
var BIPO = [
  { stoffe: ['dop', 'ser'], menge: 16, leben: 1.4, signal: 0.95, weg: 'auf', blaeschen: 8, innen: 1 },
  { stoffe: ['dop', 'ser'], menge: 10, leben: 1, signal: 0.5, weg: 'auf', blaeschen: 6, innen: 1 },
  { stoffe: ['dop', 'ser'], menge: 5, leben: 0.7, signal: 0.1, weg: 'auf', blaeschen: 4, innen: 1 }];
var GLU = { stoffe: ['glu'], menge: 16, leben: 1.8, signal: 0.95, weg: 'auf', blaeschen: 8, fluss: 1 };
function mit(a, b) { return Object.assign({}, a, b); }
var SZENEN = {
  depression: { ohne: DEP }, schizophrenie: { ohne: SCHIZO }, angst: { ohne: ANGST }, adhs: { ohne: ADHS }, alzheimer: { ohne: ALZ },
  bipolar: { phasen: BIPO },
  alkohol: { phasen: [
    { stoffe: ['gaba'], menge: 10, leben: 1.2, signal: 0.1, weg: 'auf', blaeschen: 6, fluss: 1, alk: true, balken: -0.8 },
    { stoffe: ['gaba'], menge: 6, leben: 0.9, signal: 0.5, weg: 'auf', blaeschen: 4, fluss: 0.5, alk: true, balken: 0 },
    ENTZUG] },
  sertralin: { ohne: DEP, mit: mit(DEP, { leben: 2.6, signal: 0.5, zu: [0] }) },
  venlafaxin: { ohne: DEP2, mit: mit(DEP2, { leben: 2.6, signal: 0.5, zu: [0, 1] }) },
  mirtazapin: { ohne: mit(DEP2, { bremse: 1 }), mit: mit(DEP2, { bremse: 2, menge: 16, leben: 1.2, signal: 0.5, blaeschen: 8 }) },
  haloperidol: { ohne: SCHIZO, mit: mit(SCHIZO, { rez: [0, 1, 2], signal: 0.5 }) },
  risperidon: { ohne: mit(SCHIZO, { stoffe: ['dop', 'ser'] }), mit: mit(SCHIZO, { stoffe: ['dop', 'ser'], rez: [0, 1, 2], signal: 0.5 }) },
  lorazepam: { ohne: ANGST, mit: mit(ANGST, { an: true, fluss: 1, signal: 0.5 }) },
  lithium: { namen: ['manisch', 'ausgeglichen', 'depressiv'], phasen: BIPO, mitPhasen: [mit(BIPO[0], { innen: 2, signal: 0.62 }), mit(BIPO[1], { innen: 2 }), mit(BIPO[2], { innen: 2, signal: 0.38 })] },
  clomethiazol: { ohne: ENTZUG, mit: mit(ENTZUG, { an: true, fluss: 0.9, signal: 0.5, balken: 0.1 }) },
  acamprosat: { ohne: GLU, mit: mit(GLU, { an: true, fluss: 0.4, signal: 0.55 }) },
  methylphenidat: { ohne: ADHS, mit: mit(ADHS, { leben: 2.6, signal: 0.5, zu: [0, 1] }) },
  atomoxetin: { ohne: ADHS, mit: mit(ADHS, { leben: 2.6, signal: 0.45, zu: [1] }) },
  donepezil: { ohne: ALZ, mit: mit(ALZ, { leben: 2.6, signal: 0.4, enzymZu: true }) },
  memantin: { ohne: mit(GLU, { plaques: true }), mit: mit(GLU, { plaques: true, kanal: [0, 1, 2], fluss: 0.3, signal: 0.5 }) },
  schmerz: { bahn: true, ohne: { laut: [1, 1, 1, 1], pg: 1 } },
  ibuprofen: { bahn: true, ohne: { laut: [1, 1, 1, 1], pg: 1 }, mit: { laut: [0.4, 0.4, 0.4, 0.4], pg: 0.25, ort: [0] } },
  metamizol: { bahn: true, ohne: { laut: [1, 1, 1, 1], pg: 1 }, mit: { laut: [0.85, 0.85, 0.5, 0.25], pg: 0.8, ort: [2, 3] } },
  paracetamol: { bahn: true, ohne: { laut: [1, 1, 1, 1], pg: 1 }, mit: { laut: [0.95, 0.95, 0.95, 0.4], pg: 0.9, ort: [3] } },
  morphin: { bahn: true, ohne: { laut: [1, 1, 1, 1], pg: 1 }, mit: { laut: [1, 1, 0.35, 0.15], pg: 1, ort: [2, 3] } },
  pregabalin: { bahn: true, ohne: { laut: [1, 1, 1, 1], pg: 1 }, mit: { laut: [1, 1, 0.4, 0.4], pg: 1, ort: [2] } },
  lidocain: { bahn: true, ohne: { laut: [1, 1, 1, 1], pg: 1 }, mit: { laut: [1, 0, 0, 0], pg: 1, ort: [1] } }
};

var MARKUP = '<button class="gh hbtn" id="schZu" aria-label="Schema schließen">×</button>' +
  '<div class="sch-kopf"><span class="kick" id="schKick"></span><span class="sch-seg" id="schArt" role="group" aria-label="Schema"></span></div>' +
  '<div class="sch-zeile"><div class="sch-seg" id="schOrt" role="group" aria-label="Ort der Lupe"></div><div class="sch-seg" id="schPhase" role="group" aria-label="Phase"></div><div class="sch-seg" id="schMittel" role="group" aria-label="Medikament"></div></div>' +
  '<svg id="schBild" role="img"></svg><p class="sch-satz" id="schSatz">Das Signal macht das Endknöpfchen innen positiv. Dadurch öffnen sich die Calciumkanäle.</p><div class="sch-ph" id="schPh"></div><svg id="schKurve" viewBox="0 0 640 72" role="img" aria-label="Verlauf der Membranspannung an der gewählten Stelle"></svg>' +
  '<div class="sch-leg" id="schLeg"></div><p class="sch-fuss" id="schFuss">Vereinfachtes Modell: Im Gehirn wirken immer viele Botenstoffe zusammen.</p>';

function anlegen(o) {
  var S = o.S, sim = o.sim, $ = function (id) { return document.getElementById(id); };
  var tafel = $('schema'); tafel.innerHTML = MARKUP;
  var det = $('schBild'), kur = $('schKurve');
  var A = { offen: false, art: 'lupe', ort: 'node', szene: null, phase: 0, mittel: true };
  var L = {}, curve = [], lastT = 0, schluessel = '', FS = 1, W = null, wAlt = null;
  function tx(p, s, x, y, a) { a = a || {}; var e = sv('text', { x: x, y: y, 'text-anchor': a.anc || 'start', 'font-size': ((a.gr || 14) * FS).toFixed(1), 'font-weight': a.fett ? 700 : 400, fill: a.f || INK }, p); e.textContent = s; return e; }
  function zeiger(p, x1, y1, x2, y2) { sv('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: MATT, 'stroke-width': 1 }, p); sv('circle', { cx: x2, cy: y2, r: 1.8, fill: MATT }, p); }
  function setLeg(items) {
    var P = $('schLeg'); P.textContent = '';
    items.forEach(function (it) { var sp = h('span', '', null, P), s = sv('svg', { width: 16, height: 16, viewBox: '-11 -11 22 22', 'aria-hidden': 'true' }, sp); ion(it[0], s).setAttribute('opacity', 1); h('span', '', it[1], sp); });
  }
  function setChips(list) { var P = $('schPh'); P.textContent = ''; L.chips = list.map(function (t) { return h('span', '', t, P); }); L.chipOn = -2; }
  function chipOn(i) { if (L.chipOn === i) return; L.chipOn = i; L.chips.forEach(function (c, ix) { c.className = ix === i ? 'on' : ''; }); }

  /* ---------- Lupe: Kurve ---------- */
  function cY(u) { return 64 - (clamp(u, -0.3, 1.1) + 0.3) / 1.4 * 56; }
  function buildCurve() {
    kur.textContent = '';
    sv('rect', { x: 0.5, y: 0.5, width: 639, height: 71, fill: '#0c1a20', stroke: '#23414D' }, kur);
    var y0 = cY(0), yt = cY(0.25);
    sv('line', { x1: 116, y1: y0, x2: 636, y2: y0, stroke: MATT, 'stroke-width': 1, 'stroke-dasharray': '2 3' }, kur);
    sv('line', { x1: 116, y1: yt, x2: 636, y2: yt, stroke: '#e8a93a', 'stroke-width': 1.5, 'stroke-dasharray': '6 3' }, kur);
    tx(kur, 'innen positiv', 6, 14, { gr: 12, f: MATT }); tx(kur, 'innen negativ', 6, 68, { gr: 12, f: MATT });
    tx(kur, 'Schwelle', 112, yt + 1, { gr: 12, f: '#e8a93a', anc: 'end' }); tx(kur, 'Ruhe', 120, y0 + 13, { gr: 11, f: MATT });
    L.poly = sv('polyline', { points: '', fill: 'none', stroke: INK, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, kur);
    L.cdot = sv('circle', { r: 4.5, fill: '#f0645a', cx: 636, cy: y0 }, kur);
  }

  /* ---------- Lupe: Membran (Axonhuegel, Axon, Schnuerring) ---------- */
  function buildMem(loc) {
    var myel = 'none', inside = loc === 'hillock' ? 'innen (Axonhügel)' : 'innen (Axon)', y;
    if (loc === 'axon' && S.myelin) { var d = sim.schaden(1); myel = d === 0 ? 'full' : (d === 1 ? 'thin' : 'frag'); }
    if (loc === 'node' && S.myelin) myel = 'edges';
    var chan = myel === 'none' || myel === 'edges' || myel === 'frag';
    L.mode = 'mem'; L.obs = OBS[loc]; L.chan = chan; L.leak = myel === 'thin' || myel === 'frag'; L.laHere = false;
    var pat = sv('pattern', { id: 'schLip', width: 12, height: 32, patternUnits: 'userSpaceOnUse', y: 92 }, sv('defs', {}, det));
    sv('rect', { width: 12, height: 32, fill: '#f3e6cc' }, pat);
    sv('circle', { cx: 6, cy: 4.5, r: 4.2, fill: '#d8b98a' }, pat); sv('circle', { cx: 6, cy: 27.5, r: 4.2, fill: '#d8b98a' }, pat);
    sv('line', { x1: 4.5, y1: 8, x2: 4.5, y2: 24, stroke: '#d8b98a', 'stroke-width': 1.2 }, pat); sv('line', { x1: 7.5, y1: 8, x2: 7.5, y2: 24, stroke: '#d8b98a', 'stroke-width': 1.2 }, pat);
    sv('rect', { x: 0, y: 0, width: 640, height: 92, fill: AUSSEN }, det);
    L.inside = sv('rect', { x: 0, y: 124, width: 640, height: 106, fill: sim.farbe(0) }, det);
    sv('rect', { x: 0, y: 92, width: 640, height: 32, fill: 'url(#schLip)' }, det);
    sv('line', { x1: 0, y1: 92, x2: 640, y2: 92, stroke: '#b8946a', 'stroke-width': 1.5 }, det); sv('line', { x1: 0, y1: 124, x2: 640, y2: 124, stroke: '#b8946a', 'stroke-width': 1.5 }, det);
    if (myel === 'none' || myel === 'frag') tx(det, 'außen', 8, 18, { gr: 15, f: MATT });
    tx(det, inside, 8, 223, { gr: 15, f: DUNKEL });
    L.plus = '+   +   +   +   +   +   +   +   +   +   +   +   +   +   +   +   +   +   +   +'; L.minus = '–   –   –   –   –   –   –   –   –   –   –   –   –   –   –   –   –   –   –   –';
    L.sOut = sv('text', { x: 14, y: 89, 'font-size': 13, 'font-weight': 700, fill: '#f0b070', 'class': 'lad' }, det); L.sOut.textContent = L.plus;
    L.sIn = sv('text', { x: 14, y: 138, 'font-size': 13, 'font-weight': 700, fill: '#2f5f9e', 'class': 'lad' }, det); L.sIn.textContent = L.minus; L.pos = null;
    var myBand = function (x0, x1, y0, y1, dash) {
      sv('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 10, fill: '#fffaf0', stroke: '#b9a074', 'stroke-width': 2, 'stroke-dasharray': dash || 'none' }, det);
      for (var yy = y0 + 9; yy < y1 - 4; yy += 9) sv('line', { x1: x0 + 8, y1: yy, x2: x1 - 8, y2: yy, stroke: '#e4d3b2', 'stroke-width': 1.3 }, det);
    };
    var m = 'middle';
    if (myel === 'full') { myBand(1, 639, 26, 90); tx(det, 'Myelinscheide', 320, 62, { anc: m, gr: 16, f: DUNKEL }); }
    if (myel === 'thin') { myBand(1, 639, 66, 90, '6 4'); tx(det, 'Myelinscheide (dünn)', 320, 48, { anc: m, gr: 16 }); }
    if (myel === 'frag') {
      [[40, 42, 90, -10], [190, 30, 70, 12], [392, 34, 80, -6], [540, 34, 60, 15]].forEach(function (f) {
        sv('rect', { x: f[0], y: f[1], width: f[2], height: 18, rx: 7, fill: '#fffaf0', stroke: '#b9a074', 'stroke-width': 1.6, 'stroke-dasharray': '4 3', transform: 'rotate(' + f[3] + ' ' + (f[0] + f[2] / 2) + ' ' + (f[1] + 9) + ')' }, det);
      });
      tx(det, 'Entmarkungsherd', 320, 18, { anc: m, gr: 16 });
    }
    if (myel === 'edges') { myBand(1, 92, 26, 90); myBand(548, 639, 26, 90); tx(det, 'Myelin', 42, 62, { anc: m, f: DUNKEL }); tx(det, 'Myelin', 598, 62, { anc: m, f: DUNKEL }); tx(det, 'Ranvier-Schnürring', 320, 18, { anc: m, gr: 16 }); }
    sv('rect', { x: 598, y: 146, width: 30, height: 76, rx: 5, fill: '#fff', stroke: '#5b6a74', 'stroke-width': 1.5 }, det);
    L.tank = sv('rect', { x: 600, y: 148, width: 26, height: 72, rx: 3, fill: '#e0963d' }, det);
    for (y = 162; y < 220; y += 14) sv('line', { x1: 600, y1: y, x2: 606, y2: y, stroke: '#5b6a74', 'stroke-width': 1 }, det);
    tx(det, 'Ionengefälle', 630, 141, { anc: 'end', f: DUNKEL });
    var r = rng(loc === 'hillock' ? 7 : (loc === 'axon' ? 11 : 23)), chanX = [180, 340, 480];
    var okOut = function (x) { if (myel === 'full' || myel === 'thin') return false; if (myel === 'edges' && (x < 100 || x > 540)) return false; if (chan && chanX.some(function (c) { return Math.abs(x - c) < 46; })) return false; return x >= 70; };
    var okIn = function (x, yy) { if (x > 580) return false; if (chan && Math.abs(x - 180) < 50 && yy < 210) return false; if ((x < 150 || (chan && x < 400)) && yy > 196) return false; return !(x > 440 && yy < 150); };
    var spots = function (n, ok, ymin, ymax) {
      var out = [], guard = 0; while (out.length < n && guard < 500) { guard++; var x = 20 + r() * 590, yy = ymin + r() * (ymax - ymin); if (ok(x, yy) && out.every(function (q) { return Math.hypot(q[0] - x, q[1] - yy) > 24; })) out.push([x, yy]); }
      return out;
    };
    L.amb = [];
    [['na', spots(13, okOut, 30, 56), 'naOut'], ['k', spots(4, okOut, 30, 56), 'kOut'], ['k', spots(11, okIn, 150, 208), 'kIn'], ['na', spots(4, okIn, 150, 208), 'naIn']].forEach(function (a) {
      a[1].forEach(function (p, ix) { L.amb.push({ g: ion(a[0], det), x: p[0], y: p[1], grp: a[2], ix: ix }); });
    });
    if (chan) {
      var mkCh = function (x, col, str, name) {
        var g = sv('g', {}, det), at = { y: 85, width: 19, height: 46, rx: 6, fill: col, stroke: str, 'stroke-width': 2 };
        var l = sv('rect', mit(at, { x: x - 24 }), g), rr = sv('rect', mit(at, { x: x + 5 }), g); tx(det, name, x, 78, { anc: m }); return { l: l, r: rr };
      };
      L.naCh = mkCh(180, '#f6c896', '#a8611a', 'Natriumkanal'); L.kCh = mkCh(340, '#b5cbec', '#2f5f9e', 'Kaliumkanal');
      L.ballLine = sv('line', { x1: 196, y1: 130, x2: 180, y2: 142, stroke: '#a8611a', 'stroke-width': 2 }, det); L.ball = sv('circle', { cx: 180, cy: 142, r: 7, fill: '#a8611a' }, det);
      var lock = function (x) { var g = sv('g', { transform: 'translate(' + x + ' 106)', opacity: 0 }, det); sv('rect', { x: -9, y: -4, width: 18, height: 14, rx: 2, fill: '#5b6a74' }, g); sv('path', { d: 'M-5,-4 V-9 A5,5 0 0 1 5,-9 V-4', fill: 'none', stroke: '#5b6a74', 'stroke-width': 3 }, g); return g; };
      L.naLock = lock(180); L.kLock = lock(340);
      L.la = sv('g', { transform: 'translate(180 104)', opacity: 0 }, det); sv('polygon', { points: '0,-10 9,-5 9,5 0,10 -9,5 -9,-5', fill: '#3d4a54', stroke: '#fff', 'stroke-width': 1.5 }, L.la); tx(L.la, 'Lidocain', 40, 48, { fett: true, f: DUNKEL });
      L.btx = sv('g', { transform: 'translate(162 108)', opacity: 0 }, det); sv('path', { d: 'M0,-9 C5,-2 7,2 0,7 C-7,2 -5,-2 0,-9Z', fill: '#a3271c', stroke: '#fff', 'stroke-width': 1 }, L.btx); tx(L.btx, 'Batrachotoxin', 58, 44, { fett: true, f: '#7c1d14' });
      L.pump = sv('rect', { x: 458, y: 80, width: 44, height: 58, rx: 16, fill: '#d6ead2', stroke: '#2e8b57', 'stroke-width': 2 }, det); tx(det, 'Na-K-Pumpe', 480, 73, { anc: m });
      L.atp = tx(det, 'ATP', 480, 156, { anc: m, gr: 13, fett: true, f: '#1d6b40' });
      L.wheel = makeWheel(det, 180, 174, 30); tx(det, 'Schaufelrad (Modellbild)', 218, 216, { f: DUNKEL });
      L.naFlow = [0, 1, 2, 3].map(function () { return ion('na', det); }); L.kFlow = [0, 1, 2, 3].map(function () { return ion('k', det); });
      L.pNa = [0, 1, 2].map(function () { return ion('na', det); }); L.pK = [0, 1].map(function () { return ion('k', det); });
      L.naP = mkPath([[168, 24], [172, 80], [176, 128], [160, 160], [132, 222]]); L.kP = mkPath([[352, 222], [344, 170], [340, 128], [340, 82], [350, 24]]);
      L.pNaP = mkPath([[470, 214], [476, 160], [480, 108], [486, 28]]); L.pKP = mkPath([[494, 28], [488, 80], [486, 140], [492, 214]]);
      L.laHere = loc === 'node';
    }
    L.sparks = [0, 1, 2, 3].map(function () { return bolt(det, 0, 0, 1.15); });
    L.leakEl = [0, 1, 2].map(function (i) {
      var g = sv('g', { opacity: 0, transform: 'translate(' + (150 + i * 170) + ' 140)' }, det);
      sv('path', { d: 'M0,0 V-34', stroke: '#c97a10', 'stroke-width': 3, 'stroke-dasharray': '5 4' }, g); sv('path', { d: 'M-6,-28 L0,-38 L6,-28', fill: 'none', stroke: '#c97a10', 'stroke-width': 3 }, g); return g;
    });
    L.wx = chan ? 218 : 0;
    setChips(chan ? PH_MEM : PH_PASS.concat(PH_MEM));
    setLeg([['na', 'Natrium (Na⁺)'], ['k', 'Kalium (K⁺)']]);
  }

  /* ---------- Lupe: Synapse (E1, H1, Endknoepfchen) ---------- */
  function rezeptor(p, x, y, fill, str) {
    var at = { fill: fill, stroke: str, 'stroke-width': 1.6 };
    return { x: x, a: sv('path', mit(at, { d: 'M' + (x - 16) + ',' + y + ' v23 h12 v-15 Z' }), p), b: sv('path', mit(at, { d: 'M' + (x + 16) + ',' + y + ' v23 h-12 v-15 Z' }), p) };
  }
  function buildSyn(type) {
    L.mode = 'syn'; L.type = type;
    var e = type !== 'h', m = 'middle', i;
    sv('rect', { x: 0, y: 0, width: 640, height: 230, fill: AUSSEN }, det);
    L.post = sv('rect', { x: 0, y: 136, width: 640, height: 94, fill: sim.farbe(0) }, det);
    sv('rect', { x: 0, y: 130, width: 640, height: 8, fill: '#f3e6cc', stroke: '#b8946a', 'stroke-width': 1.5 }, det);
    L.pre = sv('path', { d: 'M110,0 L110,56 C110,92 150,100 200,100 L440,100 C490,100 530,92 530,56 L530,0 Z', fill: '#f6e7cf', stroke: '#b8946a', 'stroke-width': 2.5 }, det);
    /* Ankommendes Signal: laeuft an der Membran beider Seiten zu den Calciumkanaelen, dahinter ist das Endknoepfchen innen positiv */
    L.clip = sv('rect', { x: 0, y: 0, width: 640, height: 0 }, sv('clipPath', { id: 'schFront' }, det));
    L.erregt = sv('path', { d: 'M111,0 L111,56 C111,91 151,99 200,99 L440,99 C489,99 529,91 529,56 L529,0 Z', fill: sim.farbe(1), 'clip-path': 'url(#schFront)', opacity: 0 }, det);
    L.ladung = []; [[122, 38], [125, 60], [141, 78], [168, 88], [230, 91], [290, 91]].forEach(function (p) {
      [p[0], 640 - p[0]].forEach(function (x) { L.ladung.push({ e: sv('text', { x: x, y: p[1] + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, 'class': 'lad' }, det), y: p[1], plus: null }); });
    });
    tx(det, type === 'out' ? 'Endknöpfchen' : (type === 'e' ? 'Endknöpfchen von E1' : 'Endknöpfchen von H1'), 122, 20, { gr: 15, f: DUNKEL });
    tx(det, type === 'out' ? 'innen (Folgeneuron)' : 'innen (Dendrit / Zellkörper)', 8, 223, { gr: 15, f: DUNKEL });
    L.ves = [[230, 46, 262], [318, 62, 320], [404, 42, 380], [470, 66, 0]].map(function (v) {
      var g = sv('g', {}, det); sv('circle', { r: 15, fill: '#fff', stroke: '#8a7a5a', 'stroke-width': 2 }, g);
      for (var k = 0; k < 3; k++) { var d = ion(e ? 'glu' : 'gaba', g); d.setAttribute('opacity', 1); d.setAttribute('transform', 'translate(' + (-6 + k * 6) + ' ' + (k === 1 ? -4 : 4) + ')'); }
      return { g: g, bx: v[0], by: v[1], fx: v[2] };
    });
    L.caCh = [200, 440].map(function (x) { var at = { y: 89, width: 11, height: 22, rx: 4, fill: '#ecd28b', stroke: '#7a5a00', 'stroke-width': 1.5 }; return { a: sv('rect', mit(at, { x: x - 14 }), det), b: sv('rect', mit(at, { x: x + 3 }), det), x: x }; });
    L.rec = [262, 320, 380].map(function (x) { return rezeptor(det, x, 117, e ? '#a9dcbf' : '#d6c2ea', e ? '#1d5c39' : '#4f2d70'); });
    tx(det, 'Vesikel', 586, 36, { anc: m }); zeiger(det, 556, 38, 486, 62);
    tx(det, 'Calciumkanal', 636, 80, { anc: 'end' }); zeiger(det, 540, 86, 456, 98);
    tx(det, 'synaptischer Spalt', 636, 122, { anc: 'end' });
    tx(det, 'Rezeptor', 480, 168, { anc: m, f: DUNKEL }); sv('line', { x1: 450, y1: 160, x2: 396, y2: 141, stroke: '#4a5b64', 'stroke-width': 1 }, det);
    L.wheel = makeWheel(det, 320, 182, 24); tx(det, 'Schaufelrad (Modellbild)', 352, 218, { f: DUNKEL });
    L.sigP = mkPath([[111, 0], [111, 56], [116, 73], [130, 86], [155, 95], [190, 100]]);
    L.sig = []; for (i = 0; i < 6; i++) L.sig.push(bolt(det, 0, 0, 1.05));
    L.ca = [0, 1, 2, 3].map(function () { return ion('ca', det); });
    L.tr = []; for (i = 0; i < 12; i++) L.tr.push(ion(e ? 'glu' : 'gaba', det));
    L.fl = []; for (i = 0; i < 6; i++) L.fl.push(ion(e ? 'na' : 'cl', det));
    [[60, 114], [150, 120], [486, 118]].forEach(function (p, ix) { if (ix === 2 && FS > 1) return; var g = ion(e ? 'na' : 'cl', det); g.setAttribute('opacity', 1); g.setAttribute('transform', 'translate(' + p[0] + ' ' + p[1] + ')'); });
    L.sparks = [0, 1, 2].map(function () { return bolt(det, 0, 0, 1.05); });
    setChips(PH_SYN);
    setLeg([['sig', 'Signal'], ['ca', 'Calcium (Ca²⁺)'], [e ? 'glu' : 'gaba', e ? 'Glutamat (Botenstoff)' : 'GABA (Botenstoff)'], [e ? 'na' : 'cl', e ? 'Natrium (Na⁺)' : 'Chlorid (Cl⁻)']]);
  }
  function radDrehen(ziel, dT) { var w = L.wheel; w.om += (ziel - w.om) * Math.min(1, dT * 5); w.ang += w.om * dT * 57.3; setA(w.rot, 'transform', 'rotate(' + (-w.ang % 360).toFixed(1) + ')'); }

  function memBild(T, dT) {
    var c = sim.comp[L.obs], s = T - c.last, u = sim.compU(L.obs), btxL = sim.btxL, G = sim.G, D = sim.durs();
    setA(L.inside, 'fill', sim.farbe(u));
    var pos = u > 0.25;
    if (pos !== L.pos) { L.pos = pos; L.sOut.textContent = pos ? L.minus : L.plus; L.sIn.textContent = pos ? L.plus : L.minus; setA(L.sOut, 'fill', pos ? '#8fbcf0' : '#f0b070'); setA(L.sIn, 'fill', pos ? '#8a5a2a' : '#2f5f9e'); }
    var ph = sim.phase(s), active = !c.passive;
    if (L.obs === 0 && !(s >= 0 && s < D.d3)) ph = 0;
    if (btxL > 0.3) ph = 1;
    var passNow = c.passive && s >= 0 && s < 0.35;
    if (L.chips.length === 5) chipOn(passNow ? 0 : (c.passive ? -1 : ph + 1)); else chipOn(c.passive ? (passNow ? -1 : 0) : ph);
    var th = 72 * G; setA(L.tank, 'y', (220 - th).toFixed(1)); setA(L.tank, 'height', th.toFixed(1));
    var want = { naOut: Math.round(4 + 9 * G), naIn: Math.round(4 * (1 - G) + 0.4), kIn: Math.round(4 + 7 * G), kOut: Math.round(4 * (1 - G) + 0.4) };
    L.amb.forEach(function (a) { if (a.ix >= want[a.grp]) { setA(a.g, 'opacity', '0'); return; } setA(a.g, 'opacity', '1'); tr(a.g, a.x + Math.sin(T * 1.7 + a.ix * 2.1) * 3, a.y + Math.cos(T * 1.3 + a.ix) * 3); });
    if (L.chan) {
      var laH = S.la && L.laHere, naOpen = btxL > 0.3 || (ph === 1 && active && S.na && !laH && s >= 0 && s < D.d1 + 0.02);
      var nf = Math.min(1, naOpen ? (btxL > 0.3 ? btxL : 1) * (0.3 + 0.7 * G) : 0), inact = btxL <= 0.3 && (ph === 2 || (ph === 1 && !S.k && s > D.d1)), kFlux = ph === 2 && S.k && active;
      var go = naOpen ? 8 : 0, gk = kFlux ? 7 : 0;
      tr(L.naCh.l, -go, 0); tr(L.naCh.r, go, 0); tr(L.kCh.l, -gk, 0); tr(L.kCh.r, gk, 0);
      setA(L.ball, 'cy', inact ? '124' : '142'); setA(L.ballLine, 'y2', inact ? '124' : '142');
      setA(L.naLock, 'opacity', S.na ? '0' : '1'); setA(L.kLock, 'opacity', S.k ? '0' : '1'); setA(L.la, 'opacity', laH ? '1' : '0'); setA(L.btx, 'opacity', btxL > 0.3 ? '1' : '0');
      L.naFlow.forEach(function (g, i) { var p = frac(T * 1.6 + i / 4), q = along(L.naP, p); setA(g, 'opacity', nf > 0 ? (nf * Math.min(1, (1 - p) * 4)).toFixed(2) : '0'); tr(g, q[0], q[1]); });
      L.kFlow.forEach(function (g, i) { var p = frac(T * 1.6 + i / 4), q = along(L.kP, p); setA(g, 'opacity', kFlux ? Math.min(1, (1 - p) * 4).toFixed(2) : '0'); tr(g, q[0], q[1]); });
      setA(L.pump, 'fill', S.pump ? '#d6ead2' : '#e2e2e2'); setA(L.pump, 'stroke', S.pump ? '#2e8b57' : '#9aa5ad');
      var pq = frac(T / 1.6);
      L.pNa.forEach(function (g, i) { if (!S.pump || pq > 0.5) { setA(g, 'opacity', '0'); return; } var q = along(L.pNaP, pq / 0.5 - i * 0.12); setA(g, 'opacity', '1'); tr(g, q[0] + (i - 1) * 7, q[1]); });
      L.pK.forEach(function (g, i) { if (!S.pump || pq <= 0.5) { setA(g, 'opacity', '0'); return; } var q = along(L.pKP, (pq - 0.5) / 0.5 - i * 0.15); setA(g, 'opacity', '1'); tr(g, q[0] + (i - 0.5) * 8, q[1]); });
      var at = !S.pump ? 'kein ATP' : (pq < 0.12 ? 'ATP' : 'ADP + P'); if (L.atp.textContent !== at) L.atp.textContent = at;
      setA(L.atp, 'fill', S.pump && pq < 0.12 ? '#1d6b40' : '#4a5b64');
      radDrehen(nf * 7, dT);
      L.sparks.forEach(function (b, i) {
        if (nf < 0.15 && L.wheel.om < 1) { setA(b, 'opacity', '0'); return; }
        var p = frac(T * 1.9 + i / 4); setA(b, 'opacity', (Math.min(1, L.wheel.om / 4) * (L.leak ? 1 - p : 1) * (1 - p * 0.3)).toFixed(2)); tr(b, L.wx + p * (590 - L.wx), 172 + Math.sin(p * 9 + i) * 12);
      });
    } else {
      L.sparks.forEach(function (b, i) {
        if (!(c.passive && s >= 0 && s < 0.35)) { setA(b, 'opacity', '0'); return; }
        var x = s / 0.35 * 760 - i * 55; setA(b, 'opacity', (x > -10 && x < 650 ? (L.leak ? clamp(1 - x / 700, 0, 1) : 1) : 0).toFixed(2)); tr(b, x, 172 + (i % 2) * 14 - 7);
      });
    }
    var leakOn = L.leak && s >= 0 && s < (L.chan ? 0.5 : 0.35) && (c.passive || ph > 0);
    L.leakEl.forEach(function (g, i) { setA(g, 'opacity', leakOn ? (0.5 + 0.5 * Math.sin(T * 12 + i)).toFixed(2) : '0'); });
    return u;
  }
  function synBild(T, dT) {
    /* a < 0: das Signal laeuft noch zu den Calciumkanaelen (Dauer weg); a = 0: angekommen, die Kanaele oeffnen sich */
    var e = L.type !== 'h', q = A.ort === 'e1' ? sim.SYN[0] : sim.SYN[3], weg = 0.35, a;
    if (A.ort === 'synapse') { weg = S.takt > 3 ? 0.12 : 0.45; a = T - sim.termT - weg; }
    else { a = T - q.flashT; if (q.pulseT >= 0 && a > 1.05) a = T - q.pulseT - weg; }
    var lauf = a < 0 ? clamp(1 + a / weg, 0, 1) : 1, front = along(L.sigP, lauf)[1], erregt = a < -weg ? 0 : (a < 0.4 ? 1 : clamp(1 - (a - 0.4) / 0.25, 0, 1));
    setA(L.erregt, 'opacity', erregt.toFixed(2)); setA(L.clip, 'height', front.toFixed(1));
    L.ladung.forEach(function (l) { var plus = erregt > 0.5 && front >= l.y; if (plus !== l.plus) { l.plus = plus; l.e.textContent = plus ? '+' : '−'; setA(l.e, 'fill', plus ? '#a03c08' : '#2f5f9e'); } });
    L.sig.forEach(function (g, i) {   /* je Seite drei Blitze wie in der Folgezelle */
      var k = i >> 1, p = lauf - k * 0.24, o = a >= -weg && a < 0.12 && p > 0 ? (1 - k * 0.2) * (a > 0 ? 1 - a / 0.12 : 1) : 0, z = along(L.sigP, p);
      setA(g, 'opacity', (o * clamp((z[1] - 6) / 10, 0, 1)).toFixed(2)); tr(g, i % 2 ? 640 - z[0] : z[0], z[1], ' scale(1.45)');
    });
    var caOpen = a >= 0 && a < 0.35;
    L.caCh.forEach(function (c) { tr(c.a, caOpen ? -4 : 0, 0); tr(c.b, caOpen ? 4 : 0, 0); setA(c.a, 'fill', caOpen ? '#ffd23f' : '#ecd28b'); setA(c.b, 'fill', caOpen ? '#ffd23f' : '#ecd28b'); });
    L.ca.forEach(function (g, i) { if (!caOpen) { setA(g, 'opacity', '0'); return; } var ch = L.caCh[i % 2], p = clamp(a / 0.35 - (i > 1 ? 0.2 : 0), 0, 1); setA(g, 'opacity', (1 - p * 0.5).toFixed(2)); tr(g, ch.x + (i > 1 ? 8 : -8) * p, 122 - p * 60); });
    L.ves.forEach(function (v) {
      var x = v.bx, y = v.by, sc = 1, op = 1, p;
      if (v.fx && a >= 0.12) {
        if (a < 0.35) { p = ease((a - 0.12) / 0.23); x = lerp(v.bx, v.fx, p); y = lerp(v.by, 84, p); }
        else if (a < 0.5) { x = v.fx; y = 84; sc = 1 - (a - 0.35) / 0.15; } else if (a < 1.5) op = 0; else if (a < 1.9) op = (a - 1.5) / 0.4;
      }
      setA(v.g, 'opacity', op.toFixed(2)); tr(v.g, x, y, ' scale(' + Math.max(0.05, sc).toFixed(2) + ')');
    });
    L.tr.forEach(function (g, i) {
      var fx = [262, 320, 380][i % 3], rx = L.rec[i % 3].x, j1 = ((i * 37) % 17) - 8, j2 = ((i * 53) % 13) - 6, x, y, op = 1, p;
      if (a < 0.42 || a > 1.5) { setA(g, 'opacity', '0'); return; }
      if (a < 0.68) { p = ease((a - 0.42) / 0.26); x = lerp(fx + j1 * 0.4, rx + j2, p); y = lerp(102, 121, p); }
      else if (a < 1.05) { x = rx + j2 + Math.sin(T * 20 + i) * 1.2; y = 121; }
      else { p = ease((a - 1.05) / 0.45); if (i % 2 === 0) { x = lerp(rx + j2, fx + j1, p); y = lerp(121, 100, p); } else { x = rx + j2 + j1 * p; y = 121 - p * 8; } op = 1 - p; }
      setA(g, 'opacity', op.toFixed(2)); tr(g, x, y);
    });
    var open = a >= 0.66 && a < 1.08;
    L.rec.forEach(function (r) { tr(r.a, open ? -4 : 0, 0); tr(r.b, open ? 4 : 0, 0); });
    L.fl.forEach(function (g, i) { if (!open) { setA(g, 'opacity', '0'); return; } var p = frac((a - 0.66) * 2.6 + (i > 2 ? 0.5 : 0)); setA(g, 'opacity', Math.min(1, (1 - p) * 3).toFixed(2)); tr(g, L.rec[i % 3].x + (p > 0.4 ? (i % 2 ? 1 : -1) * (p - 0.4) * 50 : 0), 108 + p * 112); });
    radDrehen(open ? (e ? 6 : -3.5) : 0, dT);
    L.sparks.forEach(function (b, i) { if (!e || L.wheel.om < 1) { setA(b, 'opacity', '0'); return; } var p = frac(T * 1.8 + i / 3); setA(b, 'opacity', (Math.min(1, L.wheel.om / 4) * (1 - p * 0.4)).toFixed(2)); tr(b, 350 + p * 270, 182 + Math.sin(p * 8 + i) * 10); });
    var bump = a < 0.66 ? 0 : (a < 0.82 ? ease((a - 0.66) / 0.16) : Math.exp(-(a - 0.82) / 0.35)), u = (e ? 0.15 : -0.12) * bump;
    setA(L.post, 'fill', sim.farbe(u));
    chipOn(a < -weg ? -1 : (a < 0 ? 0 : (a < 0.38 ? 1 : (a < 0.66 ? 2 : (a < 1.05 ? 3 : (a < 1.6 ? 4 : -1))))));
    return u;
  }
  function lupeBild() {
    var T = sim.T, dT = Math.max(0, T - lastT);
    if (T < lastT - 1e-9) curve.length = 0;
    lastT = T;
    var u = L.mode === 'mem' ? memBild(T, dT) : synBild(T, dT);
    if (!curve.length || T - curve[curve.length - 1][0] >= 0.01) curve.push([T, u]);
    while (curve.length && curve[0][0] < T - 3) curve.shift();
    var pts = ''; curve.forEach(function (q) { pts += (636 - (T - q[0]) / 3 * 516).toFixed(1) + ',' + cY(q[1]).toFixed(1) + ' '; });
    setA(L.poly, 'points', pts); setA(L.cdot, 'cy', cY(u).toFixed(1));
  }

  /* ---------- Wirkort: Synapse je Botenstoff (viewBox 440 x 250, mit Balken 440 x 292) ---------- */
  var REZX = [145, 195, 245, 295], TAKT = 2.2;
  var FARBE = { ser: ['#bcd5f5', '#2f5f9e'], nor: ['#f6c4b8', '#8f3420'], dop: ['#f3dc9c', '#7a5a00'], gaba: ['#d6c2ea', '#4f2d70'], glu: ['#a9dcbf', '#1d5c39'], ach: ['#f2c3dd', '#7d2a5c'] };
  function buildSynapse(z) {
    var m = 'middle', zwei = z.stoffe.length > 1, i, y;
    W = { art: 'syn', z: z, sig: wAlt && wAlt.art === 'syn' ? wAlt.sig : z.signal, bal: wAlt && wAlt.bal !== undefined ? wAlt.bal : z.balken };
    sv('rect', { x: 0, y: 0, width: 440, height: 250, fill: AUSSEN }, det);
    W.post = sv('path', { d: 'M0,186 C60,176 120,174 220,174 C320,174 380,176 440,186 L440,250 L0,250 Z', fill: sim.farbe(0), stroke: '#b8946a', 'stroke-width': 3 }, det);
    W.pre = sv('path', { d: 'M112,-3 L112,56 C112,92 134,104 172,104 L268,104 C306,104 328,92 328,56 L328,-3 Z', fill: '#f6e7cf', stroke: '#b8946a', 'stroke-width': 2.5 }, det);
    tx(det, 'Endknöpfchen', 220, 15, { anc: m, gr: 12, f: DUNKEL });
    var stoffVon = function (k) { return z.stoffe[zwei && k >= 2 ? 1 : 0]; };
    W.rec = REZX.map(function (x, k) { var f = FARBE[stoffVon(k)]; return rezeptor(det, x, 163, f[0], f[1]); });
    /* Blaeschen */
    var VP = [[150, 40], [292, 42], [220, 38], [185, 62], [256, 64], [148, 72], [292, 74], [220, 78]];
    W.ves = VP.slice(0, z.blaeschen).map(function (p, k) {
      var g = sv('g', {}, det); sv('circle', { r: 11, fill: '#fff', stroke: '#8a7a5a', 'stroke-width': 1.6 }, g);
      for (var q = 0; q < 3; q++) { var d = ion(z.stoffe[zwei ? k % 2 : 0], g); d.setAttribute('opacity', 1); d.setAttribute('transform', 'translate(' + [-4.2, 4.2, 0][q] + ' ' + [2.8, 2.8, -4.2][q] + ') scale(.8)'); }
      return { g: g, x: p[0], y: p[1], k: k };
    });
    /* Transporter, Bremsrezeptor, Enzym */
    W.trans = []; W.mittel = [];
    var mittel = function (x, y2, sc) { var g = ion('mittel', det); g.setAttribute('opacity', 1); g.setAttribute('transform', 'translate(' + x + ' ' + y2 + ') scale(' + (sc || 1) + ')'); return g; };
    if (z.weg === 'auf') (zwei ? [0, 1] : [0]).forEach(function (k) {
      var x = k ? 310 : 130, y0 = 94, f = FARBE[z.stoffe[k]], g = sv('g', { transform: 'translate(' + x + ' ' + y0 + ') rotate(' + (k ? -28 : 28) + ')' }, det);
      sv('rect', { x: -12, y: -12, width: 9, height: 24, rx: 4, fill: f[0], stroke: f[1], 'stroke-width': 1.5 }, g); sv('rect', { x: 3, y: -12, width: 9, height: 24, rx: 4, fill: f[0], stroke: f[1], 'stroke-width': 1.5 }, g);
      sv('path', { d: 'M0,-14 V-26 M-4,-21 L0,-27 L4,-21', fill: 'none', stroke: f[1], 'stroke-width': 2 }, g);
      W.trans[k] = [x, y0];
      if (z.zu && z.zu.indexOf(k) >= 0) mittel(x + (k ? 5 : -5), y0 + 13);
    });
    if (z.weg === 'auf') { tx(det, 'Transporter', 4, 98, { gr: 11.5 }); tx(det, '(Wiederaufnahme)', 4, 98 + 13 * FS, { gr: 11.5 }); zeiger(det, 4 + 69 * FS, 94, 118, 96); }
    if (z.bremse) {
      sv('path', { d: 'M212,96 v14 h5 v-7 h6 v7 h5 v-14 Z', fill: '#cfd8dc', stroke: '#37474f', 'stroke-width': 1.5 }, det);
      tx(det, 'Bremsrezeptor', 436, 40, { anc: 'end', gr: 11.5 }); tx(det, '(Alpha-2)', 436, 40 + 13 * FS, { anc: 'end', gr: 11.5 }); zeiger(det, 362, 60, 229, 103);
      if (z.bremse === 2) mittel(220, 113);
    }
    if (z.weg === 'enzym') {
      W.enz = [330, 140]; sv('path', { d: 'M330,140 L342,131 A15,15 0 1 0 342,149 Z', fill: z.enzymZu ? '#8f9aa0' : '#7fc6a4', stroke: '#1d5c39', 'stroke-width': 1.5, transform: 'rotate(180 330 140)' }, det);
      tx(det, 'abbauendes', 436, 134, { anc: 'end', gr: 11.5 }); tx(det, 'Enzym', 436, 134 + 13 * FS, { anc: 'end', gr: 11.5 });
      if (z.enzymZu) mittel(319, 140);
    }
    if (z.plaques) { [[34, 128, 1.5], [58, 146, 1.1], [18, 150, 1.2], [396, 112, z.weg === 'enzym' ? 0 : 1.3], [418, 126, z.weg === 'enzym' ? 0 : 1]].forEach(function (p) { if (!p[2]) return; var g = ion('amy', det); g.setAttribute('opacity', 1); g.setAttribute('transform', 'translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')'); }); }
    /* Beschriftung */
    tx(det, 'Bläschen mit', 4, 30, { gr: 11.5 }); tx(det, 'Botenstoff', 4, 30 + 13 * FS, { gr: 11.5 }); zeiger(det, 4 + 77 * FS, 27, 138, 38);
    if (!z.plaques) tx(det, 'synaptischer Spalt', 4, 148, { gr: 11.5, f: MATT }); else {
      var re = z.weg === 'auf' ? { anc: 'end', gr: 11.5 } : { gr: 11.5 }, ax = z.weg === 'auf' ? 436 : 4, ay = z.weg === 'auf' ? 78 : 86;
      tx(det, 'Ablagerung', ax, ay, re); tx(det, '(Amyloid)', ax, ay + 13 * FS, re);
    }
    tx(det, 'Rezeptor', 436, z.weg === 'enzym' ? 172 : 150, { anc: 'end', gr: 11.5 }); zeiger(det, 436 - 50 * FS, z.weg === 'enzym' ? 168 : 146, 312, 170);
    tx(det, 'Folgezelle', 6, 242, { gr: 12, f: DUNKEL });
    /* Signal in der Folgezelle */
    tx(det, 'Signal in der Folgezelle', 336, 201, { anc: m, gr: 11.5, f: DUNKEL });
    sv('rect', { x: 246, y: 207, width: 180, height: 12, rx: 6, fill: '#fff', stroke: '#4a5b64', 'stroke-width': 1.2 }, det);
    W.sigBar = sv('rect', { x: 248, y: 209, width: 10, height: 8, rx: 4, fill: '#e0963d' }, det);
    W.sigTxt = [['schwach', 266], ['normal', 336], ['stark', 408]].map(function (t) { return tx(det, t[0], t[1], 234, { anc: m, gr: 11, f: DUNKEL }); });
    /* Signalweg in der Zelle */
    if (z.innen) {
      tx(det, 'Signalweg in der Zelle', 92, 226, { gr: 11, f: DUNKEL });
      [[132, 200], [160, 206], [188, 200]].forEach(function (p, k, a) { if (k) sv('line', { x1: a[k - 1][0] + 8, y1: a[k - 1][1], x2: p[0] - 8, y2: p[1], stroke: '#37474f', 'stroke-width': 2 }, det); sv('circle', { cx: p[0], cy: p[1], r: 7, fill: '#cfe3d6', stroke: '#2e6b4a', 'stroke-width': 1.5 }, det); });
      if (z.innen === 2) mittel(160, 206, 0.95);
    }
    /* Teilchen */
    W.fl = []; if (z.fluss) for (i = 0; i < 8; i++) { var fg = sv('g', {}, det); ion(z.stoffe[0] === 'gaba' ? 'cl' : 'na', fg).setAttribute('opacity', 1); W.fl.push(fg); }
    W.dots = []; if (!z.fluss) for (i = 0; i < 12; i++) W.dots.push(sv('circle', { r: 2.6, fill: '#f7c518', stroke: '#7a5200', 'stroke-width': 0.8, opacity: 0 }, det));
    W.tr = []; for (i = 0; i < 4 * z.menge; i++) W.tr.push(ion(z.stoffe[zwei ? i % 2 : 0], det));
    if (z.rez) z.rez.forEach(function (k) { mittel(REZX[zwei ? [0, 1, 2][k] : k], 168); });
    if (z.kanal) z.kanal.forEach(function (k) { mittel(REZX[k], 181, 0.8); });
    if (z.an) [0, 1, 2, 3].forEach(function (k) { mittel(REZX[k] + 23, 171, 0.72); });
    if (z.alk) [0, 1, 2, 3].forEach(function (k) { var g = ion('alk', det); g.setAttribute('opacity', 1); g.setAttribute('transform', 'translate(' + (REZX[k] + 23) + ' 170)'); });
    /* Balken Bremse / Gas */
    if (z.balken !== undefined) {
      y = 268; sv('rect', { x: 0, y: 250, width: 440, height: 42, fill: '#0c1a20' }, det);
      tx(det, 'Bremse (GABA)', 6, y + 7, { gr: 11.5, f: '#C79BEC' }); tx(det, 'Gas (Glutamat)', 434, y + 7, { anc: 'end', gr: 11.5, f: '#7FDCA6' });
      sv('rect', { x: 118, y: y - 4, width: 204, height: 14, rx: 7, fill: '#23414D' }, det);
      W.balF = sv('rect', { x: 220, y: y - 2, width: 0, height: 10, fill: '#8f5cc0' }, det);
      sv('line', { x1: 220, y1: y - 9, x2: 220, y2: y + 15, stroke: MATT, 'stroke-width': 1.5, 'stroke-dasharray': '3 2' }, det);
      W.balK = sv('rect', { x: -3, y: y - 8, width: 6, height: 22, rx: 3, fill: INK }, det);
    }
    var leg = z.stoffe.map(function (s) { return [s, NAMEN[s]]; });
    if (z.fluss) leg.push(z.stoffe[0] === 'gaba' ? ['cl', 'Chlorid (Cl⁻)'] : ['na', 'Natrium (Na⁺)']);
    if (z.alk) leg.push(['alk', 'Alkohol']);
    if (A.mittel && A.name) leg.push(['mittel', A.name]);
    setLeg(leg);
  }
  function auf(w, ziel, dt, dauer) { return w + clamp(ziel - w, -dt / dauer, dt / dauer); }
  function synapseBild(t, dt) {
    var z = W.z, zwei = z.stoffe.length > 1, takt = Math.floor(t / TAKT), ph = t / TAKT - takt, i;
    W.sig = auf(W.sig, z.signal, dt, 1.5);
    setA(W.sigBar, 'width', (6 + 170 * W.sig).toFixed(1)); setA(W.sigBar, 'fill', W.sig < 0.34 ? '#5f8fc4' : (W.sig > 0.7 ? '#d0453a' : '#2e8b57'));
    var st = W.sig < 0.34 ? 0 : (W.sig > 0.7 ? 2 : 1); W.sigTxt.forEach(function (e, k) { setA(e, 'font-weight', k === st ? '700' : '400'); });
    var stoss = ph > 0.28 ? Math.exp(-(ph - 0.28) * 3.2) : 0;
    setA(W.post, 'fill', sim.farbe(0.75 * W.sig * (0.35 + 0.65 * stoss)));
    /* Blaeschen: die ersten wandern beim Ausschuetten zur Membran */
    var n = Math.min(z.blaeschen, Math.max(1, Math.round(z.menge / 5)));
    W.ves.forEach(function (v) {
      var x = v.x, y = v.y, op = 1, sc = 1, rang = (v.k + takt) % z.blaeschen;
      if (rang < n) { if (ph < 0.14) { y = lerp(v.y, 92, ease(ph / 0.14)); } else if (ph < 0.2) { y = 92; sc = 1 - (ph - 0.14) / 0.07; } else op = clamp((ph - 0.6) / 0.2, 0, 1); }
      setA(v.g, 'opacity', op.toFixed(2)); tr(v.g, x, y + (rang < n ? 0 : 1.2 * Math.sin(t * 1.4 + v.k)), ' scale(' + Math.max(0.05, sc).toFixed(2) + ')');
    });
    /* Botenstoff: ausgeschuettet bei ph 0.16, am Rezeptor oder schwebend, danach Transporter, Enzym oder Zerstreuen */
    for (i = 0; i < W.tr.length; i++) {
      var g = W.tr[i], k = i % z.menge, gen = takt - Math.floor(i / z.menge), al = t / TAKT - gen - 0.16, seite = zwei ? i % 2 : 0;
      if (al < 0 || al > z.leben + 0.35 || gen < 0) { setA(g, 'opacity', '0'); continue; }
      var x0 = 150 + 140 * streu(k * 3 + 1), sx, sy, x, y, op = 1, frei = zwei ? [seite * 2, seite * 2 + 1] : [0, 1, 2, 3], slot = frei[Math.floor(k / (zwei ? 2 : 1)) % frei.length], bes = z.rez && z.rez.indexOf(slot) >= 0;
      if (gen === takt && k < 4 && !bes) { sx = REZX[slot]; sy = 164; }
      else { sx = 140 + 160 * streu(k * 7 + gen * 5 + 2); sy = 120 + 36 * streu(k * 11 + gen * 3 + 4); }
      if (al < 0.14) { var p = ease(al / 0.14); x = lerp(x0, sx, p); y = lerp(106, sy, p); op = Math.min(1, al * 20); }
      else {
        x = sx + 2 * Math.sin(t * 3 + i); y = sy + 1.6 * Math.cos(t * 2.6 + i * 1.7);
        if (gen < takt && k < 4 && !bes) { var rueck = ease(ph / 0.1); x = lerp(REZX[slot], x, rueck); y = lerp(164, y, rueck); }
        if (al > z.leben) {
          var q = ease((al - z.leben) / 0.35), blockiert = z.zu && z.zu.indexOf(seite) >= 0, ziel = z.weg === 'enzym' ? (z.enzymZu ? null : [322, 140]) : (blockiert ? null : (W.trans[seite] || null));
          if (ziel) { x = lerp(x, ziel[0], q); y = lerp(y, ziel[1], q); op = 1 - Math.max(0, (q - 0.8) / 0.2); } else { x += (x < 220 ? -40 : 40) * q; op = 1 - q; }
        }
      }
      setA(g, 'opacity', op.toFixed(2)); tr(g, x, y);
    }
    var offen = ph > 0.28 && ph < 0.28 + 0.5;
    W.rec.forEach(function (r, k) { var o2 = offen && !(z.rez && z.rez.indexOf(k) >= 0); tr(r.a, o2 ? -2.5 : 0, 0); tr(r.b, o2 ? 2.5 : 0, 0); });
    W.fl.forEach(function (f, k) {
      var p2 = (ph - 0.28 - 0.04 * (k % 4) - (k > 3 ? 0.2 : 0)) / 0.3; if (k >= Math.round(8 * z.fluss) || p2 < 0 || p2 > 1) { setA(f, 'opacity', '0'); return; }
      setA(f, 'opacity', Math.min(1, (1 - p2) * 3).toFixed(2)); tr(f, REZX[[1, 2, 0, 3][k % 4]] + (k > 3 ? 7 : -4) * p2, 150 + 54 * p2, ' scale(.62)');
    });
    W.dots.forEach(function (d, k) {
      var r = k % 4, p3 = (ph - 0.3 - 0.13 * Math.floor(k / 4)) / 0.4; if (k >= Math.round(12 * W.sig) || p3 < 0 || p3 > 1 || (z.rez && z.rez.indexOf(r) >= 0)) { setA(d, 'opacity', '0'); return; }
      setA(d, 'opacity', (1 - p3).toFixed(2)); tr(d, REZX[r] + (r - 1.5) * 8 * p3, 188 + 26 * p3);
    });
    if (W.balK) { W.bal = auf(W.bal, z.balken, dt, 0.9); var bx = 220 + 90 * W.bal; setA(W.balF, 'x', Math.min(220, bx).toFixed(1)); setA(W.balF, 'width', Math.abs(bx - 220).toFixed(1)); setA(W.balF, 'fill', bx < 220 ? '#8f5cc0' : '#2e8b57'); tr(W.balK, bx, 0); }
  }

  /* ---------- Wirkort: Schmerzbahn ---------- */
  var OX = [58, 166, 274, 384];
  function buildBahn(z) {
    var m = 'middle', i;
    W = { art: 'bahn', z: z, laut: wAlt && wAlt.art === 'bahn' ? wAlt.laut : z.laut.slice(), pg: wAlt && wAlt.art === 'bahn' ? wAlt.pg : z.pg };
    sv('rect', { x: 0, y: 0, width: 440, height: 250, fill: AUSSEN }, det);
    /* Verbindung */
    sv('path', { d: 'M58,108 H384', stroke: '#6f8f9c', 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none' }, det);
    sv('path', { d: 'M58,108 H384', stroke: '#A9CFE0', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none' }, det);
    /* Gewebe: Haut mit Verletzung und Schmerzfuehlern */
    sv('path', { d: 'M8,70 C24,60 42,74 58,66 C74,60 92,72 104,66 L104,146 C84,154 30,154 8,146 Z', fill: '#e8b79c', stroke: '#a96b4e', 'stroke-width': 2 }, det);
    sv('path', { d: 'M8,70 C24,60 42,74 58,66 C74,60 92,72 104,66 L104,78 C84,84 30,82 8,82 Z', fill: '#f3d3bf' }, det);
    sv('polygon', { points: '32,58 40,74 34,90 26,74', fill: '#b3322a', stroke: '#7a1d17', 'stroke-width': 1 }, det);
    sv('path', { d: 'M104,108 H70 M70,108 L48,96 M70,108 L46,112 M70,108 L52,128', stroke: '#d9b338', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, det);
    W.pgE = []; for (i = 0; i < 10; i++) W.pgE.push(ion('pg', det));
    /* Nervenfaser: Huelle mit Schnuerring und Natriumkanaelen */
    [[122, 36], [174, 36]].forEach(function (r) { sv('rect', { x: r[0], y: 95, width: r[1], height: 26, rx: 10, fill: '#fffaf0', stroke: '#b9a074', 'stroke-width': 1.6 }, det); sv('line', { x1: r[0] + 6, y1: 108, x2: r[0] + r[1] - 6, y2: 108, stroke: '#A9CFE0', 'stroke-width': 5 }, det); });
    [161, 167].forEach(function (x) { sv('rect', { x: x, y: 98, width: 4.5, height: 20, rx: 2, fill: '#f6c896', stroke: '#a8611a', 'stroke-width': 1.2 }, det); });
    /* Rueckenmark: Querschnitt mit grauer Substanz */
    sv('ellipse', { cx: 274, cy: 108, rx: 43, ry: 36, fill: '#f0e2c6', stroke: '#b8946a', 'stroke-width': 2 }, det);
    sv('path', { d: 'M274,103 C266,103 262,92 254,84 C248,80 244,90 249,100 C253,108 246,116 247,126 C249,136 262,134 266,122 C268,115 271,113 274,113 C277,113 280,115 282,122 C286,134 299,136 301,126 C302,116 295,108 299,100 C304,90 300,80 294,84 C286,92 282,103 274,103Z', fill: '#c98f86', stroke: '#8d564d', 'stroke-width': 1.4 }, det);
    /* Gehirn von der Seite */
    W.hirn = sv('path', { d: 'M344,112 C334,96 346,74 366,72 C378,60 404,62 414,74 C430,78 436,98 428,112 C424,124 410,126 402,124 L398,142 L388,142 L386,126 C370,130 350,126 344,112Z', fill: '#e3b7ae', stroke: '#96584d', 'stroke-width': 2 }, det);
    sv('path', { d: 'M354,104 C362,96 366,104 374,98 M366,84 C374,80 378,90 388,84 M394,76 C396,86 408,82 412,90 M384,108 C394,102 400,112 412,106', fill: 'none', stroke: '#96584d', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, det);
    W.puls = []; for (i = 0; i < 9; i++) W.puls.push(sv('circle', { r: 5, fill: '#f7c518', stroke: '#7a5200', 'stroke-width': 1, opacity: 0 }, det));
    /* Beschriftung, Balken je Ort */
    tx(det, 'Entzündungsstoffe', 6, 24, { gr: 11.5 }); tx(det, '(Prostaglandine)', 6, 24 + 13 * FS, { gr: 11.5 }); zeiger(det, 52, 30 + 13 * FS, 60, 82);
    W.bar = [];
    ['Gewebe', 'Nervenfaser', 'Rückenmark', 'Gehirn'].forEach(function (t, k) {
      var wirk = z.ort && z.ort.indexOf(k) >= 0;
      tx(det, t, OX[k], 172, { anc: m, gr: 12.5, fett: wirk, f: wirk ? BRASS : INK });
      sv('rect', { x: OX[k] - 42, y: 182, width: 84, height: 13, rx: 6, fill: '#0c1a20', stroke: '#3a5a66', 'stroke-width': 1.2 }, det);
      W.bar.push(sv('rect', { x: OX[k] - 40, y: 184, width: 80, height: 9, rx: 4.5, fill: '#d0453a' }, det));
      if (wirk) { sv('ellipse', { cx: OX[k] + (k === 3 ? 2 : 0), cy: k === 3 ? 101 : 108, rx: 53, ry: 48, fill: 'none', stroke: BRASS, 'stroke-width': 2.2, 'stroke-dasharray': '6 4' }, det); [[-16, -20], [12, -26], [2, 20]].forEach(function (d) { var g = ion('mittel', det); g.setAttribute('opacity', 1); g.setAttribute('transform', 'translate(' + (OX[k] + d[0]) + ' ' + (108 + d[1]) + ')'); }); }
    });
    tx(det, 'Schmerzsignal', 220, 218, { anc: m, gr: 12, f: MATT });
    sv('path', { d: 'M' + (220 + 46 * FS) + ',214 H' + (290 + 20 * FS) + ' m-7,-4 l7,4 l-7,4', fill: 'none', stroke: MATT, 'stroke-width': 1.5 }, det);
    var leg = [['pg', 'Entzündungsstoffe (Prostaglandine)']]; if (A.mittel && A.name) leg.push(['mittel', A.name]);
    setLeg(leg);
  }
  function bahnBild(t, dt) {
    var z = W.z, i;
    W.laut = W.laut.map(function (v, k) { return auf(v, z.laut[k], dt, 1.2); }); W.pg = auf(W.pg, z.pg, dt, 1.2);
    W.bar.forEach(function (b, k) { setA(b, 'width', Math.max(0, 80 * W.laut[k]).toFixed(1)); setA(b, 'opacity', W.laut[k] > 0.02 ? '1' : '0'); });
    setA(W.hirn, 'fill', 'rgb(' + [lerp(227, 236, W.laut[3]), lerp(183, 110, W.laut[3]), lerp(174, 92, W.laut[3])].map(Math.round).join(',') + ')');
    W.pgE.forEach(function (g, k) { var an = k < Math.round(10 * W.pg); setA(g, 'opacity', an ? '1' : '0'); tr(g, 44 + 46 * streu(k * 5 + 2) + 2 * Math.sin(t * 1.8 + k * 2), 88 + 50 * streu(k * 9 + 1) + 2 * Math.cos(t * 1.5 + k)); });
    for (i = 0; i < W.puls.length; i++) {
      var p = frac(t * 0.16 + i / 9), x = 58 + 326 * p, l = x < 112 ? 0 : (x < 166 ? 0 : (x < 274 ? 1 : (x < 372 ? 2 : 3))), v = W.laut[l];
      setA(W.puls[i], 'opacity', v < 0.03 ? '0' : Math.min(1, p * 14, (1 - p) * 14).toFixed(2)); setA(W.puls[i], 'r', (1.8 + 4.4 * v).toFixed(2)); tr(W.puls[i], x, 108);
    }
  }

  /* ---------- Aufbau, Umschalten ---------- */
  function knoepfe(el, liste, an, klick) {
    el.textContent = ''; el.hidden = !liste.length;
    liste.forEach(function (t, i) {
      var b = h('button', 'gh' + (i === an ? ' on' : ''), t[0], el); b.setAttribute('aria-pressed', i === an ? 'true' : 'false'); if (t[1]) b.setAttribute('aria-label', t[1]);
      b.addEventListener('click', function () { klick(i); });
    });
  }
  function szeneJetzt() { var q = SZENEN[A.szene], m = A.mittel; if (!q) return null; return q.phasen ? (m && q.mitPhasen ? q.mitPhasen : q.phasen)[A.phase] : (m && q.mit ? q.mit : q.ohne); }
  function bauen() {
    if (!A.offen) return;
    FS = o.schmal() ? 1.2 : 1;
    var q = SZENEN[A.szene], wirk = A.art === 'wirkort' && !!q, drug = q && (q.mit || q.mitPhasen);
    tafel.classList.toggle('wirk', wirk); tafel.classList.toggle('syn', !wirk && (A.ort === 'e1' || A.ort === 'h1' || A.ort === 'synapse')); $('schKick').textContent = wirk ? 'Schema · Wirkort' : 'Schema · Lupe';
    knoepfe($('schArt'), q ? [['Lupe'], ['Wirkort']] : [], wirk ? 1 : 0, function (i) { A.art = i ? 'wirkort' : 'lupe'; bauen(); });
    knoepfe($('schOrt'), wirk ? [] : ORTE.map(function (e) { return [e[1], e[2]]; }), ORTE.map(function (e) { return e[0]; }).indexOf(A.ort), function (i) { A.ort = ORTE[i][0]; bauen(); });
    knoepfe($('schPhase'), wirk && q.phasen ? A.phasen.map(function (t) { return [t]; }) : [], A.phase, function (i) { A.phase = i; bauen(); });
    knoepfe($('schMittel'), wirk && drug ? [['ohne Medikament'], ['mit Medikament']] : [], A.mittel ? 1 : 0, function (i) { A.mittel = !!i; bauen(); });
    det.textContent = ''; L = {}; wAlt = W; W = null; schluessel = lageSchluessel();
    if (wirk) {
      var z = szeneJetzt(); $('schPh').textContent = '';
      det.setAttribute('viewBox', '0 0 440 ' + (z.balken !== undefined ? 292 : (q.bahn ? 226 : 250)));
      det.setAttribute('aria-label', q.bahn ? 'Schmerzbahn vom Gewebe bis zum Gehirn' : 'Synapse mit ' + z.stoffe.map(function (s) { return NAMEN[s]; }).join(' und '));
      if (q.bahn) buildBahn(z); else buildSynapse(z);
      wAlt = null;
    } else {
      wAlt = null; det.setAttribute('viewBox', '0 0 640 230'); det.setAttribute('aria-label', 'Vergrößerte Ansicht der gewählten Stelle');
      if (A.ort === 'e1') buildSyn('e'); else if (A.ort === 'h1') buildSyn('h'); else if (A.ort === 'synapse') buildSyn('out'); else buildMem(A.ort);
      buildCurve(); curve.length = 0; lastT = sim.T;
    }
    A.bild(0); o.beimWechsel();
  }
  function lageSchluessel() { return [A.art, A.ort, S.myelin, S.ms, o.schmal()].join('|'); }
  A.oeffne = function (ort) { A.offen = true; A.art = 'lupe'; if (ort) A.ort = ort; W = null; tafel.classList.add('show'); document.body.classList.add('schema-an'); bauen(); };
  A.zu = function () { if (!A.offen) return; A.offen = false; W = null; tafel.classList.remove('show'); document.body.classList.remove('schema-an'); o.beimWechsel(); };
  A.wirkort = function () { return A.offen && A.art === 'wirkort' && !!SZENEN[A.szene]; };
  A.synapse = function () { return A.wirkort() && !SZENEN[A.szene].bahn; };
  /* Krankheitsbild oder Medikament gewaehlt (sc = Eintrag der Texte oder null) */
  A.szenario = function (sc) {
    var vor = A.szene; A.szene = sc && SZENEN[sc.id] ? sc.id : null;
    if (A.szene) { A.phasen = sc.phasen || SZENEN[A.szene].namen; A.phase = 0; A.mittel = true; A.name = sc.kind === 'drug' ? sc.name.split(' ')[0] : ''; A.oeffneWirkort(); }
    else if (vor && A.offen && A.art === 'wirkort') A.zu(); else if (vor && A.offen) bauen();
  };
  A.oeffneWirkort = function () { A.offen = true; A.art = 'wirkort'; W = null; tafel.classList.add('show'); document.body.classList.add('schema-an'); bauen(); };
  A.setze = function (was, wert) { A[was] = wert; bauen(); };   /* Pruefzugang: ort, phase, mittel, art */
  A.bild = function (dt) {
    if (!A.offen) return;
    if (schluessel !== lageSchluessel()) { bauen(); return; }
    if (W) { if (W.art === 'syn') synapseBild(o.uhr() + 0.0001, dt); else bahnBild(o.uhr(), dt); } else lupeBild();
  };
  $('schZu').onclick = A.zu;

  /* ---------- Wettlauf (im Reiter Myelin & MS, 220 px breit: Namen ueber den Bahnen) ---------- */
  var race = null, RC = null, rc = null, rennen = 0, N = sim.N;
  function rxp(i) { return 10 + (i + 0.5) / N * 262; }
  /* Laufzeiten bis zum Ende oder bis zur ersten zerstoerten Scheide (aus = Ausfall) */
  function sched(my, stufe, aus) {
    var times = [0], t = 0, j;
    for (j = 1; j < N; j++) { if (aus && sim.lauf(j, my, stufe) >= 0.09 && !sim.istRing(j)) return { times: times, end: t, ok: false }; t += sim.lauf(j, my, stufe); times.push(t); }
    return { times: times, end: t, ok: true };
  }
  function buildRace() {
    var lvl = race ? race.lvl : (S.ms || 2); rc.textContent = ''; RC = { lvl: lvl, lanes: [] };
    ['mit Myelin', 'ohne Myelin', 'MS ' + ['', 'leicht', 'mittel', 'schwer'][lvl]].forEach(function (name, li) {
      var y = 30 + li * 58, k, q;
      sv('text', { x: 4, y: y - 14, 'font-size': 13, fill: INK }, rc).textContent = name;
      sv('line', { x1: 10, y1: y, x2: 272, y2: y, stroke: '#b8946a', 'stroke-width': 9, 'stroke-linecap': 'round' }, rc); sv('line', { x1: 10, y1: y, x2: 272, y2: y, stroke: 'rgb(169,207,224)', 'stroke-width': 5, 'stroke-linecap': 'round' }, rc);
      if (li !== 1) for (k = 0; k < 7; k++) {
        var x0 = rxp(8 * k + 0.5) + 1, x1 = rxp((k < 6 ? 8 * k + 7 : 54) + 0.5) - 1, d = li ? sim.muster(lvl)[k] : 0, at = { x: x0, width: x1 - x0, fill: '#fffaf0', stroke: '#b9a074' };
        for (q = 0; q < 2; q++) { if (d === 0) sv('rect', mit(at, { y: q ? y + 4 : y - 10, height: 6, rx: 3 }), rc); else if (d === 1) sv('rect', mit(at, { y: q ? y + 4 : y - 7, height: 3, 'stroke-dasharray': '3 2' }), rc); }
        if (d === 2) sv('rect', { x: x0 + 3, y: y - 11, width: 10, height: 5, fill: '#fffaf0', stroke: '#b9a074', 'stroke-dasharray': '2 2', transform: 'rotate(-15 ' + (x0 + 8) + ' ' + (y - 9) + ')' }, rc);
      }
      sv('rect', { x: 10, y: y + 13, width: 262, height: 8, rx: 4, fill: '#23414D' }, rc);
      var bar = sv('rect', { x: 10, y: y + 13, width: 0, height: 8, rx: 4, fill: '#4aa3a8' }, rc), dot = bolt(rc, 10, y, 0.9), res = sv('text', { x: 298, y: y + 6, 'text-anchor': 'end', 'font-size': 17, 'font-weight': 700, opacity: 0 }, rc);
      RC.lanes.push({ bar: bar, dot: dot, res: res, y: y });
    });
    sv('line', { x1: 276, y1: 14, x2: 276, y2: 172, stroke: MATT, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, rc);
  }
  A.wettlauf = function (svg) { rc = svg; rc.setAttribute('viewBox', '0 0 300 176'); buildRace(); };
  A.rennen = function (wert) {   /* wert: Pruefzugang fuer den Bildvergleich (Nummer des Laufs) */
    var lvl = S.ms || 2; rennen = wert || rennen + 1;
    race = { t: -0.3, lvl: lvl, lanes: [sched(true, 0), sched(false, 0), sched(true, lvl, lvl === 3 || (lvl === 2 && rennen % 2 === 0))] };
    race.max = Math.max.apply(null, race.lanes.map(function (l) { return l.end; })) || 1; buildRace(); A.rennBild(0);
  };
  A.rennBild = function (dt) {
    if (!rc) return;
    if (!race) { if (RC.lvl !== (S.ms || 2)) buildRace(); return; }
    race.t = Math.min(race.t + dt, race.max + 2);
    race.lanes.forEach(function (ln, li) {
      var R = RC.lanes[li], tt = Math.max(0, race.t), fertig = tt >= ln.end, i = 0;
      setA(R.bar, 'width', (Math.min(tt, ln.end) / race.max * 262).toFixed(1)); setA(R.bar, 'fill', fertig && !ln.ok ? '#f0645a' : '#4aa3a8');
      while (i < ln.times.length - 1 && ln.times[i + 1] <= tt) i++;
      var x = rxp(i); if (i < ln.times.length - 1) x = lerp(rxp(i), rxp(i + 1), clamp((tt - ln.times[i]) / ((ln.times[i + 1] - ln.times[i]) || 1), 0, 1));
      setA(R.dot, 'opacity', race.t < 0 || (fertig && !ln.ok) ? '0' : '1'); tr(R.dot, x, R.y);
      if (fertig) { R.res.textContent = ln.ok ? '✓' : '✕'; setA(R.res, 'fill', ln.ok ? '#3fbf77' : '#f0645a'); setA(R.res, 'opacity', '1'); } else setA(R.res, 'opacity', '0');
    });
  };
  return A;
}

Kern.form('neuronschema', { anlegen: anlegen, szenen: SZENEN });
})();
