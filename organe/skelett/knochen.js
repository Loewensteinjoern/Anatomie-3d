/* =====================================================================
   Knochenaufbau - Schnittmodelle durch die Knochenarten
   App-Code zur Adresse #skelett/knochen, Zoomstufe des Skeletts (wie Lunge -> Alveole). Übernommen aus Jörns Einzeldatei skelett-knochenarten.html (Version 2.0):
   sieben Schnittmodelle, Schichttexte und acht Wissensfragen wörtlich; neue und geänderte Texte von Jörn freigegeben: docs/freigaben/skelett-2-texte.md.
   Modelldaten: Kern.Formen.knochendaten (organe/skelett/knochen-daten.js, erzeugt von tools/skelett/schnitte.js), Entpacken mit Kern.Formen.skelett.entpacken.
   Koordinaten: Einheiten der Datei, umgerechnet wie das Skelett (x = linke Körperseite, y oben, z vorn).
   Für die Kamerafahrt des Skeletts (skelett.js, Abschnitt 4b): organ.laden (Modelle auspacken), organ.netze (ein Modell als three.js-Teile), organ.start (Startansicht
   eines Modells), organ.wahl (Modell, mit dem die Ansicht öffnet; danach das zuletzt gezeigte). Prüfzugang window.KnochenApp.
   ===================================================================== */
(function () {
'use strict';
var PI = Math.PI, DEG = PI / 180;
/* =====================================================================
   Inhalte (Daten, getrennt vom Code)
   ===================================================================== */
var MARKUP = `<div id="title">
  <div class="kicker">Knochenaufbau &middot; Textus osseus</div>
  <h1>Kompakta, Spongiosa &amp; <em>Knochenmark</em></h1>
  <div class="sub">Außen fest, innen schwammartig: So ist Knochen leicht und trotzdem stabil.</div>
</div>

<div class="panel" id="tools">
  <div class="trow" id="mZeile"><span class="cap">Modell</span></div>
  <div class="trow">
    <span class="cap">Ansicht</span>
    <button id="bHome" class="gh">Startansicht</button>
    <button id="bLab" class="gh on">Beschriftung</button>
    <button id="bSpin" class="gh">Drehen</button>
  </div>
</div>

<div class="panel" id="rail"></div>

<div class="panel" id="info">
  <button class="cls" id="bCls" aria-label="Schließen">&times;</button>
  <h3 id="iDe"></h3>
  <p id="iTx"></p>
  <div class="knoepfe" id="iKn"></div>
</div>

<div class="panel" id="scard" aria-live="polite">
  <button class="gh hbtn" id="sClose" aria-label="Schließen">&times;</button>
  <div class="kick" id="sKick"></div>
  <h3 id="sTitle"></h3>
  <div class="lead" id="sLead"></div>
  <div class="after" id="sAfter"></div>
</div>`;

/* Hilfekarten: [Schlüssel, Titel, Text, Merke] */
var HILFE = [
  ['umbau', 'Knochen im Umbau', 'Knochen wird ein Leben lang umgebaut. Osteoklasten bauen alte Knochensubstanz ab, Osteoblasten bauen neue auf. So passt sich der Knochen an die Belastung an, kleine Schäden werden repariert, und bei Bedarf wird Calcium ins Blut abgegeben.',
    'Osteoblasten bauen, Osteoklasten klauen.'],
  ['mark', 'Rotes und gelbes Knochenmark', 'Im roten Knochenmark entstehen rote und weiße Blutkörperchen und Blutplättchen. Beim Neugeborenen füllt es fast alle Knochen. Später wird es nach und nach durch gelbes Fettmark ersetzt, zuerst an Händen und Füßen. Beim Erwachsenen liegt rotes Mark vor allem in Becken, Wirbeln, Brustbein, Rippen und Schädel sowie im oberen Bereich von Oberarm und Oberschenkel.',
    'Für eine Knochenmarkpunktion wird deshalb meist der hintere Beckenkamm genutzt.'],
  ['belastung', 'Pflege: Knochen braucht Belastung', 'Knochen wird dort kräftiger, wo er belastet wird. Fehlt die Belastung, zum Beispiel bei langer Bettruhe, überwiegt der Abbau und der Knochen verliert an Festigkeit. Frühe Mobilisation wirkt dem entgegen, soweit sie ärztlich erlaubt ist. Wichtig sind außerdem genug Calcium und Vitamin D.',
    'Stehen und Gehen trainieren auch die Knochen, nicht nur die Muskeln.'],
  ['modell', 'So liest du das Modell', 'Jedes Schnittmodell zeigt einen Musterknochen, vereinfacht und vergrößert. Ein Teil ist weggeschnitten, damit du hineinsehen kannst. Wählst du eine Schicht, werden die anderen durchscheinend. Der Röhrenknochen zeigt Wachstumsfuge und gelbes Mark zugleich, obwohl die Fuge beim Erwachsenen verknöchert ist. Das rote Mark zwischen den Bälkchen ist nicht eigens dargestellt.',
    'Das Osteon ist viel stärker vergrößert als die anderen Modelle. In Wirklichkeit ist es nur etwa 0,2 bis 0,3 mm dick.']
];
/* Antipp-Aufgaben: m = Modell, s = gesuchte Schicht, auch = gilt ebenfalls */
var FIND = [
  { m: 'roehre', s: 'spong', q: 'Tippe die Schicht an, in der Blutzellen gebildet werden.' },
  { m: 'roehre', s: 'komp', q: 'Tippe die Schicht an, die den Schaft biegefest macht.' },
  { m: 'roehre', s: 'periost', q: 'Tippe die Haut an, die den Knochen außen umgibt.' },
  { m: 'roehre', s: 'fuge', q: 'Tippe die Stelle an, an der der Knochen in die Länge wächst.' },
  { m: 'roehre', s: 'mark', q: 'Tippe an, wo beim Erwachsenen gelbes Knochenmark liegt.' },
  { m: 'roehre', s: 'knorpel', q: 'Tippe die glatte Schicht an der Gelenkfläche an.' },
  { m: 'osteon', s: 'gefaess', q: 'Tippe das Blutgefäß im Havers-Kanal an.' },
  { m: 'platt', s: 'int', q: 'Tippe die Platte an, die zum Gehirn hin liegt.' },
  { m: 'platt', s: 'diploe', q: 'Tippe die Spongiosa zwischen den beiden Platten an.' },
  { m: 'unregel', s: 'disc', q: 'Tippe den Teil an, der kein Knochen ist und Stöße abfängt.' },
  { m: 'sesam', s: 'sehne', auch: 'band', q: 'Tippe die Sehne an, in die die Kniescheibe eingelagert ist.' },
  { m: 'luft', s: 'schleim', auch: 'ostium', q: 'Tippe die Schleimhaut an, die die Kieferhöhle auskleidet.' }
];

/* ---- Wörtlich aus Jörns Datei; geändert nur die Knochenmark-Stellen (kurz.spong, sesam.spong, Erklärung zur Blutbildung, NAMEN), siehe docs/freigaben/skelett-2-texte.md ---- */
var LUPE_ORDER=['roehre','osteon','platt','kurz','unregel','sesam','luft'];
var LUPE_SHORT={roehre:'Röhrenknochen',osteon:'Osteon',platt:'Platter Knochen',kurz:'Kurzer Knochen',unregel:'Wirbel',sesam:'Sesambein',luft:'Lufthaltiger Knochen'};
var LUPE_INTRO={
 roehre:'Längsschnitt durch das obere Ende eines Röhrenknochens, zum Beispiel des Oberschenkels. Ein Viertel ist weggeschnitten. Die Knochenhaut ist zurückgeschlagen.',
 osteon:'Stark vergrößerter Ausschnitt aus der Kompakta: ein **Osteon** (Havers-System). Ein Osteon ist nur etwa 0,2 bis 0,3 mm dick. Knochen wird ständig umgebaut: **Osteoblasten** bauen auf, **Osteoklasten** bauen ab.',
 platt:'Ausschnitt aus dem Schädeldach, ein Viertel ist weggeschnitten: zwei feste Platten mit Spongiosa dazwischen.',
 kurz:'Ein Handwurzelknochen, ein Viertel ist weggeschnitten.',
 unregel:'Ein Lendenwirbel in der Mitte längs durchgeschnitten, oben und unten je eine Bandscheibe.',
 sesam:'Längsschnitt durch die Kniescheibe: Sie liegt in der Sehne vor dem Oberschenkelknochen.',
 luft:'Ausschnitt aus dem Oberkiefer, ein Viertel ist weggeschnitten. Innen liegt die Kieferhöhle, darunter Zähne.'
};
var LAYER_TXT={
 roehre:{knorpel:'Glatter, **hyaliner Knorpel** an der Gelenkfläche. Er hat keine Blutgefäße und wird über die Gelenkflüssigkeit ernährt.',
  spong:'Schwammartiges Gerüst aus feinen **Knochenbälkchen**. Die Bälkchen verlaufen entlang der Belastungslinien – so ist der Knochen leicht und trotzdem stabil. In den Zwischenräumen liegt **rotes Knochenmark**, in dem Blutzellen gebildet werden.',
  fuge:'Knorpelige **Wachstumsfuge** zwischen Schaft und Knochenende. Hier wächst der Knochen bei Kindern und Jugendlichen in die Länge. Nach dem Wachstum verknöchert sie zur **Epiphysenlinie**.',
  komp:'Dichte, harte Außenschicht. Im Schaft ist sie besonders dick und macht den Knochen **biegefest**. Sie ist aus vielen **Osteonen** aufgebaut.',
  mark:'Hohlraum im Schaft. Beim Erwachsenen enthält er **gelbes Knochenmark** (Fettmark). Bei großem Blutbedarf kann es sich wieder in blutbildendes rotes Mark umwandeln.',
  periost:'Dünne Haut, die den Knochen außen umgibt – nur nicht am Gelenkknorpel. Sie ist reich an **Blutgefäßen und Nerven**, deshalb schmerzt ein Knochenbruch stark. Aus ihr wächst der Knochen in die Dicke, und sie hilft bei der Heilung.'},
 osteon:{gefaess:'Im **Havers-Kanal** in der Mitte des Osteons verlaufen Blutgefäße und Nerven, die den Knochen versorgen.',
  lam1:'Dünne Knochenschichten liegen **ringförmig** um den Havers-Kanal – ähnlich wie die Jahresringe eines Baumes.',
  lam2:'Dünne Knochenschichten liegen **ringförmig** um den Havers-Kanal – ähnlich wie die Jahresringe eines Baumes.',
  zellen:'**Knochenzellen (Osteozyten)** sitzen in kleinen Höhlen zwischen den Lamellen. Über feine Fortsätze sind sie miteinander verbunden.',
  matrix:'Zwischen den Osteonen füllen Reste älterer, umgebauter Osteonen die Lücken (**Schaltlamellen**).',
  volk:'Der **Volkmann-Kanal** verläuft quer. Er verbindet die Gefäße der Havers-Kanäle mit der Knochenhaut und der Markhöhle.'},
 platt:{periost:'Die **Knochenhaut** überzieht auch die platten Knochen – gut durchblutet und schmerzempfindlich.',
  ext:'Die **äußere Platte** aus fester Kompakta.',
  diploe:'Die **Diploë** ist die Spongiosa zwischen den beiden Platten. Sie enthält rotes Knochenmark und Venen.',
  int:'Die **innere Platte** aus Kompakta liegt zum Gehirn hin. Sie ist dünner und spröder als die äußere.'},
 kurz:{knorpel:'**Gelenkknorpel** überzieht die Flächen, mit denen der Knochen an seine Nachbarn grenzt.',
  komp:'Nur eine **dünne Rinde** aus Kompakta.',
  spong:'Innen ganz mit **Spongiosa** gefüllt, dazwischen Knochenmark, beim Erwachsenen vor allem gelbes. Eine Markhöhle gibt es nicht.'},
 unregel:{komp:'Eine **dünne Schicht Kompakta** umgibt den Wirbel.',
  spong:'Der **Wirbelkörper** ist mit Spongiosa gefüllt. Sie trägt das Gewicht und enthält rotes Knochenmark.',
  disc:'**Kein Knochen:** Die Bandscheibe ist eine Scheibe aus Faserknorpel – außen ein fester Faserring, innen ein weicher Gallertkern. Sie fängt Stöße ab.'},
 sesam:{sehne:'Die kräftige **Sehne des vierköpfigen Oberschenkelmuskels** zieht über das Knie. Die Kniescheibe ist in sie eingelagert.',
  band:'Unterhalb der Kniescheibe setzt das **Kniescheibenband** die Sehne bis zum Schienbein fort.',
  komp:'Außen eine Schicht **Kompakta**.',
  spong:'Innen **Spongiosa** mit Knochenmark.',
  knorpel:'Die Rückseite der Kniescheibe ist mit **Gelenkknorpel** überzogen. Sie gleitet in einer Rinne des Oberschenkelknochens.',
  femur:'Der **Oberschenkelknochen** – die Kniescheibe gleitet vor seinem unteren Ende.'},
 luft:{knochen:'Eine **dünne Knochenwand** umschließt die Höhle.',
  schleim:'**Schleimhaut** kleidet die Höhle aus, wie in der Nase.',
  luft:'Die **Kieferhöhle** ist die größte Nasennebenhöhle. Sie ist mit Luft gefüllt.',
  ostium:'Über die **Öffnung zur Nasenhöhle** werden Luft und Sekret ausgetauscht. Schwillt die Schleimhaut an, kann sie verlegt werden.',
  zahn:'Die **Wurzeln der oberen Backenzähne** liegen dicht unter dem Boden der Kieferhöhle. Eine Entzündung an der Zahnwurzel kann deshalb auf die Kieferhöhle übergreifen.'}
};
/* die acht Fragen zum Knochenaufbau; die übrigen vier der Datei stehen in skelett.js */
var MCQ=[
 {q:'Wo liegt beim Erwachsenen das gelbe Knochenmark?',o:['in der Markhöhle im Schaft der Röhrenknochen','in der Spongiosa der Wirbelkörper','in der Knochenhaut','im Gelenkknorpel'],x:'Die **Markhöhle** im Schaft enthält gelbes Knochenmark (Fettmark). Rotes Knochenmark liegt in der Spongiosa.',l:'roehre'},
 {q:'Was ist die Epiphysenfuge?',o:['eine Wachstumsfuge aus Knorpel, an der der Knochen in die Länge wächst','ein Gelenk zwischen zwei Knochen','eine Naht im Schädeldach','ein Kanal für Blutgefäße'],x:'An der **Epiphysenfuge** wachsen Röhrenknochen bei Kindern und Jugendlichen in die Länge.',l:'roehre'},
 {q:'Warum schmerzt ein Knochenbruch so stark?',o:['Die Knochenhaut ist reich an Nerven.','Die Spongiosa enthält viele Nerven.','Das gelbe Knochenmark ist schmerzempfindlich.','Der Gelenkknorpel reißt immer mit.'],x:'Die **Knochenhaut (Periost)** ist reich an Nerven und Blutgefäßen.',l:'roehre'},
 {q:'Wie ist ein platter Knochen aufgebaut?',o:['zwei Platten aus Kompakta mit Spongiosa dazwischen','ein Rohr aus Kompakta mit Markhöhle','nur aus Spongiosa ohne Rinde','aus Knorpel mit einer Luftkammer'],x:'Außen und innen je eine Platte aus **Kompakta**, dazwischen **Spongiosa (Diploë)**.',l:'platt'},
 {q:'Warum ist die Spongiosa wie ein Gerüst aus Bälkchen gebaut?',o:['Sie ist leicht und trotzdem stabil, die Bälkchen folgen den Belastungslinien.','Damit Luft im Knochen gespeichert werden kann.','Damit der Knochen biegsam wie Knorpel bleibt.','Weil dort keine Blutzellen gebildet werden.'],x:'Die Bälkchen verlaufen entlang der **Belastungslinien**: wenig Material, viel Stabilität.',l:'kurz'},
 {q:'Wo wird beim Erwachsenen vor allem Blut gebildet?',o:['im roten Knochenmark, zum Beispiel in Becken, Brustbein und Wirbelkörpern','im gelben Knochenmark der Markhöhle','in der Knochenhaut','im Gelenkknorpel'],x:'Das **rote Knochenmark** in der Spongiosa der platten Knochen und der Wirbelkörper bildet Blutzellen.',l:'platt'},
 {q:'Was verläuft im Havers-Kanal eines Osteons?',o:['Blutgefäße und Nerven','gelbes Knochenmark','Gelenkflüssigkeit','Luft'],x:'Der **Havers-Kanal** in der Mitte des Osteons führt Blutgefäße und Nerven.',l:'osteon'},
 {q:'Warum heilt Gelenkknorpel nach einer Verletzung schlecht?',o:['Er hat keine eigenen Blutgefäße.','Er enthält rotes Knochenmark.','Er ist von der Knochenhaut überzogen.','Er besteht aus Osteonen.'],x:'Gelenkknorpel hat **keine Blutgefäße** und wird über die Gelenkflüssigkeit ernährt.',l:'roehre'}
];
/* ---- Ende der Texte aus Jörns Datei ---- */
var NAMEN = { 'kurz.spong': 'Spongiosa mit Knochenmark' };   /* Schichtnamen, die von der Datei abweichen */

/* =====================================================================
   1. Modelldaten auspacken, ein Schnittmodell als three.js-Teile (auch für die Kamerafahrt des Skeletts)
   ===================================================================== */
var SZENEN = null, ladeP = null;   /* Modell -> { titel, cam, teile, box }; bleibt für die Sitzung im Speicher (Zahlen, keine three.js-Objekte) */
var organ = { renderer: {}, aufbauen: aufbauen, wahl: 'roehre' };
function pt(p) { return [p[0], p[2], -p[1]]; }   /* Datei -> App (wie Kern.Formen.skelett.punkt) */
function auspacken(D, buf) {
  var b = new Uint8Array(buf), n = b.length / 2, p = 0, S = {};
  function wort() { var w = b[p] | b[n + p] << 8; p++; return w; }
  D.meta.ordnung.forEach(function (sid) {
    var m = D.meta.szenen[sid], Z = S[sid] = { titel: m.title, cam: m.cam, teile: [], box: { lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] } };
    m.layers.forEach(function (l) {
      var t = { id: l.id, name: NAMEN[sid + '.' + l.id] || l.name, farbe: l.col, lab: l.lab ? pt(l.lab) : null, von: l.von || null, ab: l.ab || 0, bis: l.ni, ni: l.ni, pos: null, idx: null };
      if (l.nv) {
        var q = new Float32Array(l.nv * 3), i, j, a, w, z = [0, 2, 1], v = [1, -1, 1];
        for (j = 0; j < 3; j++) for (i = 0, a = 0; i < l.nv; i++) {
          w = wort(); a = ((a + ((w >>> 1) ^ -(w & 1)) + 32768) & 65535) - 32768; w = v[j] * a * D.meta.raster;
          q[i * 3 + z[j]] = w; if (w < Z.box.lo[z[j]]) Z.box.lo[z[j]] = w; if (w > Z.box.hi[z[j]]) Z.box.hi[z[j]] = w;
        }
        t.pos = q;
      }
      Z.teile.push(t);
    });
    Z.teile.forEach(function (t) { if (t.von) { t.wirt = Z.teile.filter(function (x) { return x.id === t.von; })[0]; t.wirt.bis = t.ab; } });
  });
  D.meta.ordnung.forEach(function (sid) { S[sid].teile.forEach(function (t) {
    if (!t.pos) return;
    t.idx = new Uint16Array(t.ni);
    for (var i = 0, h = 0, k; i < t.ni; i++) { k = h - wort(); if (k === h) h++; t.idx[i] = k; }
  }); });
  return S;
}
/* Modelle laden und auspacken (einmal je Sitzung) */
organ.laden = function () {
  if (SZENEN) return Promise.resolve(SZENEN);
  if (!ladeP) {
    ladeP = Promise.all([Kern.formLaden('skelett'), Kern.formLaden('knochendaten')]).then(function (f) { return f[0].entpacken(f[1].daten).then(function (buf) { return (SZENEN = auspacken(f[1], buf)); }); });
    ladeP.catch(function () { ladeP = null; });
  }
  return ladeP;
};
/* Ein Schnittmodell: { gruppe, teile: [{ id, name, farbe, lab, mesh (oder null) }] }; jede Schicht mit eigenem Material */
organ.netze = function (sid, envTex) {
  var G = new THREE.Group(), wirte = {}; G.name = 'Schnittmodell ' + sid;
  function attribute(w) {   /* Knoten und Normalen eines Teils; die abgetrennten Teile nutzen sie mit (keine Kante an der Trennstelle) */
    if (wirte[w.id]) return wirte[w.id];
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(w.pos, 3)); g.setIndex(new THREE.BufferAttribute(w.idx, 1)); g.computeVertexNormals();
    return (wirte[w.id] = g.attributes);
  }
  var T = SZENEN[sid].teile.map(function (t) {
    var o = { id: t.id, name: t.name, farbe: t.farbe, lab: t.lab, mesh: null }, w = t.wirt || t;
    if (!w.pos) return o;
    var a = attribute(w), g = new THREE.BufferGeometry(), m = Kern.mat(parseInt(t.farbe.slice(1), 16), { rough: 0.72, env: 0.22, side: THREE.DoubleSide }, envTex);
    g.setAttribute('position', a.position); g.setAttribute('normal', a.normal);
    g.setIndex(new THREE.BufferAttribute(t.wirt ? w.idx.subarray(t.ab) : w.idx.subarray(0, t.bis), 1));
    m.name = sid + '.' + t.id; o.mesh = new THREE.Mesh(g, m); o.mesh.name = t.name; o.mesh.userData.t = o; G.add(o.mesh);
    return o;
  });
  return { gruppe: G, teile: T };
};

/* =====================================================================
   2. Startansicht (auch für die Kamerafahrt aus dem Skelett), freier Bildbereich
   ===================================================================== */
var KAMERA_FOV = 38;                               /* wie die Kamera des Rahmens */
/* freier Bereich für das Modell; karte = Oberkante einer offenen Karte (nur Handy; Desktop siehe bereich) oder 0 */
function bereichFuer(w, h, toolsOben, toolsUnten, karte) {
  if (w < 1000) return { x0: 0, x1: w, y0: karte ? 56 : 74, y1: karte ? Math.max(150, karte - 8) : Math.max(240, (toolsOben > 100 ? toolsOben : h * 0.6) - 8), labW: 98, fit: 68 };
  return { x0: 290, x1: w - 22, y0: Math.max(84, Math.ceil(toolsUnten) + 10), y1: h - 36, labW: 150, fit: 160 };
}
function abstandFuer(ext, r, fov, h) {
  var pxe = Math.min((r.y1 - r.y0) / ext[1], Math.max(60, r.x1 - r.x0 - 2 * r.fit) / ext[0]);
  return h / (2 * Math.tan(fov * PI / 360) * Math.max(pxe, 0.5));
}
/* Blickrichtung der Datei, Mitte und sichtbare Breite und Höhe (Quader des Modells aus dieser Richtung, etwas Luft für die Perspektive) */
function ansichtVon(sid) {
  var Z = SZENEN[sid], th = -Z.cam.az * DEG, ph = (90 - Z.cam.el) * DEG, lo = Z.box.lo, hi = Z.box.hi, x = 0, y = 0;
  for (var i = 0; i < 8; i++) {
    var a = [(i & 1 ? 1 : -1) * (hi[0] - lo[0]) / 2, (i & 2 ? 1 : -1) * (hi[1] - lo[1]) / 2, (i & 4 ? 1 : -1) * (hi[2] - lo[2]) / 2];
    x = Math.max(x, Math.abs(a[0] * Math.cos(th) - a[2] * Math.sin(th)));
    y = Math.max(y, Math.abs(-a[0] * Math.cos(ph) * Math.sin(th) + a[1] * Math.sin(ph) - a[2] * Math.cos(ph) * Math.cos(th)));
  }
  return { theta: th, phi: ph, target: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], ext: [x * 2.12, y * 2.12], halb: x };
}
/* Werkzeugleiste vor dem Aufbau (noch nicht im DOM): Höhe gemessen bei 1280 x 800 und 390 x 844; kommen Zeilen oder Knöpfe dazu, neu messen */
var WERKZEUG_H = { desktop: 80, handy: 98 };
function werkzeugRand(w, h) {
  if (w <= 1000) { var u = h - 6 - Math.floor(0.34 * h * 64) / 64; return { oben: u - WERKZEUG_H.handy, unten: u }; }
  return { oben: 18, unten: 18 + WERKZEUG_H.desktop };
}
organ.start = function (w, h, sid) {   /* erst nach organ.laden */
  var t = werkzeugRand(w, h), r = bereichFuer(w, h, t.oben, t.unten, 0), a = ansichtVon(sid);
  return { theta: a.theta, phi: a.phi, dist: abstandFuer(a.ext, r, KAMERA_FOV, h), target: a.target, versatz: [w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2] };
};

function aufbauen(umg) {
var canvas = umg.canvas, renderer = umg.renderer, scene = umg.szene, camera = umg.kamera, envTex = umg.envTex;
umg.bereich.innerHTML = MARKUP;

var abgebaut = false;
var $ = function (id) { return document.getElementById(id); };
var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
function leeren(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
function rich(e, t) { t.split('**').forEach(function (s, i) { if (s) e.appendChild(i % 2 ? el('b', '', s) : document.createTextNode(s)); }); return e; }   /* **fett** */
function knopf(txt, fn, cls) { var b = el('button', cls || 'gh', txt); b.addEventListener('click', fn); return b; }

/* =====================================================================
   3. Zustand: gezeigtes Modell, gewählte und ausgeblendete Schichten (Regeln der Datei; gleichnamige Teile gehören zusammen, z. B. Lamellen)
   ===================================================================== */
var sid = null, M = null, cur = null, aus = {}, showLabels = true, spin = false, lv = 0;   /* lv: Version für die Beschriftung */
var nachFlug = null;                               /* Modellwechsel am Ende einer Fahrt (Kompakta -> Osteon und zurück) */
var MIT = { 'luft.luft': ['schleim'] };            /* Schicht ohne eigene Fläche: was dazu fest bleibt */
var BLICK = { 'luft.ostium': [-62, 76] };          /* Schicht auf der Rückseite: Blickrichtung (Grad) */
var mBtn = {};
function teilVon(name) { return M.teile.filter(function (t) { return t.name === name; })[0] || null; }
function teilText(t) { return (LAYER_TXT[sid] || {})[t.id] || ''; }
/* gewählte Schicht fest, die übrigen durchscheinend */
function einfaerben() {
  var c = cur && !aus[cur] ? teilVon(cur) : null, mit = c ? MIT[sid + '.' + c.id] || [] : [];
  M.teile.forEach(function (t) {
    if (!t.mesh) return;
    var m = t.mesh.material, fest = !c || t.name === cur || mit.indexOf(t.id) >= 0;
    t.mesh.visible = !aus[t.name];
    if (m.transparent === fest) m.needsUpdate = true;
    m.transparent = !fest; m.opacity = fest ? 1 : 0.13; m.depthWrite = fest; t.mesh.renderOrder = fest ? 0 : 1; t.fest = fest;
  });
  lv++;
}
function zeigeModell(neu) {   /* Modell austauschen (ohne Kamera) */
  if (M) { scene.remove(M.gruppe); Kern.entsorgen(M.gruppe, envTex); }
  sid = organ.wahl = neu; M = organ.netze(sid, envTex); cur = null; aus = {};
  scene.add(M.gruppe);
  Object.keys(mBtn).forEach(function (k) { mBtn[k].classList.toggle('on', k === sid); });
  $('info').classList.remove('show'); einfaerben(); schichtListe();
}
/* Modell wählen; weg: 'hinein' (aus der Kompakta ins Osteon) oder 'hinaus' (zurück zum Röhrenknochen) */
function setModell(neu, weg) {
  if (quiz && quiz.items[quiz.i] && quiz.items[quiz.i].find && !quiz.res && neu !== quiz.items[quiz.i].find.m) return;   /* Antipp-Aufgabe läuft */
  setSpin(false); nachFlug = null;
  if (neu === sid) { waehle(null); heim(800); return; }
  if (weg === 'hinein') {
    waehle(null); nachFlug = function () { zeigeModell(neu); platz(); setzeHeim(3.4); heim(900); };
    flug(view.theta, view.phi, 2.6, V.apply(null, SZENEN.roehre.teile.filter(function (t) { return t.id === 'komp'; })[0].lab), 700); festerFlug = false; return;
  }
  if (weg === 'hinaus') {
    waehle(null); nachFlug = function () {
      zeigeModell(neu); platz(); setzeHeim(1); view.dist = 2.6; view.target.set.apply(view.target, SZENEN.roehre.teile.filter(function (t) { return t.id === 'komp'; })[0].lab); heim(900);
    };
    flug(view.theta, view.phi, fitDist * 3.4, view.target.clone(), 500); festerFlug = false; return;
  }
  zeigeModell(neu); platz(); setzeHeim(1.5); view.theta += 0.5; heim(800);
}
/* Schicht wählen (Modell, Liste); null: keine */
function waehle(name) {
  cur = name; einfaerben(); schichtListe();
  if (!name) { $('info').classList.remove('show'); platz(); return; }
  closeCard(true);
  var t = teilVon(name), b = BLICK[sid + '.' + t.id];
  $('iDe').textContent = t.name; rich(leeren($('iTx')), teilText(t)); knoepfe(leeren($('iKn')), t);
  $('info').classList.add('show'); $('info').scrollTop = 0; platz();
  if (b) { setSpin(false); flug(b[0] * DEG, b[1] * DEG, view.dist, view.target.clone(), 900); }
}
function knoepfe(K, t) {
  if (sid === 'roehre' && t.id === 'komp') K.appendChild(knopf('Kompakta vergrößern: Osteon ansehen', function () { setModell('osteon', 'hinein'); }));
  if (sid === 'osteon') K.appendChild(knopf('Zurück zum Röhrenknochen', function () { setModell('roehre', 'hinaus'); }));
  return K;
}
/* Reiter Schichten: Titel, Einleitung, Liste. Auf dem Handy steht der Text der gewählten Schicht unter ihrer Zeile (statt in der Infokarte), damit das Modell frei bleibt */
function schichtListe() {
  var W = leeren($('sListe')), da = {}, zeile = null;
  W.appendChild(el('h2', 'mtitel', SZENEN[sid].titel)); W.appendChild(rich(el('p', 'dis-intro'), LUPE_INTRO[sid]));
  W.appendChild(rich(el('p', 'dis-intro hinweis'), 'Tippe eine **Schicht im Modell** oder in der Liste an. Ein zweites Antippen in der Liste blendet sie aus und wieder ein.'));
  M.teile.forEach(function (t) {
    if (da[t.name]) return; da[t.name] = 1;
    var r = el('div', 'row' + (aus[t.name] ? ' off' : '') + (cur === t.name ? ' sel' : '')), sw = el('span', 'sw'), nm = el('span', 'nm');
    r.tabIndex = 0; r.dataset.s = t.id; r.setAttribute('role', 'button'); r.setAttribute('aria-pressed', String(!aus[t.name]));
    sw.style.background = t.id === 'luft' ? 'transparent' : t.farbe; nm.appendChild(el('b', '', t.name)); r.appendChild(sw); r.appendChild(nm);
    r.addEventListener('click', function () { zeileGetippt(t); });
    r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zeileGetippt(t); } });
    W.appendChild(r);
    if (cur === t.name) { var d = el('div', 'ztext'), k = knoepfe(el('div', 'knoepfe'), t); d.appendChild(rich(el('p'), teilText(t))); if (k.firstChild) d.appendChild(k); W.appendChild(d); zeile = r; }
  });
  if (zeile && window.innerWidth <= 1000) $('rail').scrollTop = Math.max(0, zeile.offsetTop - 6);
}
function zeileGetippt(t) {
  if (quiz) return;
  if (cur === t.name && t.mesh) { aus[t.name] = !aus[t.name]; einfaerben(); schichtListe(); return; }
  waehle(t.name);
}

/* ---- Karte (Hilfe, Üben) ---- */
function karte(kick, titel) {
  $('info').classList.remove('show');
  $('sKick').textContent = kick; $('sTitle').textContent = titel; leeren($('sLead')); leeren($('sAfter')); $('sAfter').classList.remove('knoepfe');
  document.querySelectorAll('.dis[data-card]').forEach(function (d) { d.classList.remove('on'); });
  $('scard').classList.add('show'); $('scard').scrollTop = 0; lv++;
}
function closeCard(ohnePlatz) {
  $('scard').classList.remove('show');
  document.querySelectorAll('.dis[data-card]').forEach(function (d) { d.classList.remove('on'); });
  lv++; if (!ohnePlatz) platz();
}
function openHelp(key) {
  var c = HILFE.filter(function (x) { return x[0] === key; })[0]; if (!c) return;
  if (quiz) quizEnde();
  if (cur) { cur = null; einfaerben(); schichtListe(); }
  karte('Hilfekarte', c[1]);
  $('sLead').textContent = c[2];
  $('sAfter').appendChild(el('h5', '', 'Merke')); $('sAfter').appendChild(el('p', '', c[3]));
  document.querySelectorAll('.dis[data-card]').forEach(function (d) { d.classList.toggle('on', d.dataset.card === key); });
  platz();
}
$('sClose').onclick = function () { if (quiz) quizEnde(); else closeCard(); };
$('bCls').onclick = function () { waehle(null); };
$('bHome').onclick = function () {   /* wie in der Datei: Auswahl und ausgeblendete Schichten zurücksetzen */
  setSpin(false); nachFlug = null; if (!quiz) { aus = {}; waehle(null); } heim(800);
};
$('bLab').onclick = function () {
  showLabels = !showLabels; this.classList.toggle('on', showLabels);
  labelBox.style.display = leaderSvg.style.display = showLabels ? '' : 'none'; lv++;
};
function setSpin(an) { spin = an; $('bSpin').classList.toggle('on', an); }
$('bSpin').onclick = function () { setSpin(!spin); };

/* =====================================================================
   4. Üben: 10 Aufgaben je Runde (6 der 8 Fragen, 4 der 12 Antipp-Aufgaben), gemischt. Math.random nur hier.
   ===================================================================== */
var quiz = null;   /* { items, i, score, ans, res } */
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function neueRunde() {
  var list = shuffle(FIND.slice()).slice(0, 4).map(function (f) { return { k: 'Im Modell finden', q: f.q, find: f }; });
  shuffle(MCQ.slice()).slice(0, 6).forEach(function (m) { list.push({ k: 'Knochenaufbau', q: m.q, o: shuffle(m.o.map(function (t, i) { return { t: t, ok: i === 0 }; })), x: m.x, modell: m.l }); });
  quiz = { items: shuffle(list), i: 0, score: 0, ans: -1, res: null };
  $('bQuiz').textContent = 'Üben beenden'; $('bQuiz').classList.add('on');
  setSpin(false); frageZeigen(true);
}
function quizEnde() {
  quiz = null; $('bQuiz').textContent = 'Neue Runde'; $('bQuiz').classList.remove('on');
  document.body.classList.remove('ueben', 'frage');
  cur = null; einfaerben(); schichtListe(); closeCard();
}
function quizPick(t) {
  var it = quiz.items[quiz.i], z = M.teile.filter(function (x) { return x.id === it.find.s; })[0], ok = t.name === z.name || t.id === it.find.auch;
  quiz.res = { ok: ok, t: t, ziel: z }; if (ok) quiz.score++;
  cur = z.name; einfaerben(); schichtListe(); frageZeigen();
}
function frageZeigen(neu) {
  var Q = quiz, it = Q.items[Q.i], L, A, fertig, ok, fb;
  if (neu) {   /* neue Aufgabe: Modell ohne Auswahl, bei Antipp-Aufgaben das passende Modell */
    cur = null; aus = {}; nachFlug = null;   /* eine laufende Fahrt ins Osteon wechselt das Modell nicht mehr */
    if (it && it.find && it.find.m !== sid) { zeigeModell(it.find.m); setzeHeim(1); } else { einfaerben(); schichtListe(); }
  }
  if (!it) {
    document.body.classList.remove('ueben', 'frage');
    karte('Geschafft', Q.score + ' von ' + Q.items.length + ' richtig');
    $('sLead').appendChild(rich(el('p'), Q.score >= 8 ? '**Sehr gut!** Du kennst den Knochenaufbau.' : Q.score >= 6 ? '**Gut gemacht!** Schau dir die Schichten, bei denen du unsicher warst, noch einmal im Modell an.'
      : 'Sieh dir die Schnittmodelle noch einmal in Ruhe an – dann versuch eine neue Runde.'));
    A = $('sAfter'); A.classList.add('knoepfe'); A.appendChild(knopf('Neue Runde', neueRunde, 'on')); platz(); return;
  }
  karte('Frage ' + (Q.i + 1) + ' von ' + Q.items.length + ' · ' + it.k, it.q);
  L = $('sLead'); A = $('sAfter');
  document.body.classList.toggle('ueben', !!it.find); document.body.classList.toggle('frage', !it.find);
  fertig = it.find ? !!Q.res : Q.ans >= 0;
  if (it.find) {
    if (!fertig) {
      L.appendChild(rich(el('p'), 'Dreh und zoome das Modell und **tippe die passende Schicht an**.'));
      A.appendChild(knopf('Überspringen', function () {
        var z = M.teile.filter(function (x) { return x.id === it.find.s; })[0];
        Q.res = { ok: false, skip: true, ziel: z }; cur = z.name; einfaerben(); schichtListe(); frageZeigen();
      }));
    } else {
      var r = Q.res; fb = el('p');
      if (r.skip) rich(fb, 'Übersprungen. Gesucht war **' + r.ziel.name + '**.');
      else if (r.ok) { fb.appendChild(el('span', 'ok', 'Richtig! ')); rich(fb, '**' + r.ziel.name + '**: ' + teilText(r.ziel)); }
      else { fb.appendChild(el('span', 'no', 'Nicht ganz. ')); rich(fb, 'Das ist **' + r.t.name + '**. Gesucht war **' + r.ziel.name + '**.'); }
      L.appendChild(fb);
    }
  } else {
    var ops = el('div', 'qopts');
    it.o.forEach(function (o, idx) {
      var b = el('button', 'gh', o.t);
      if (fertig) { b.disabled = true; if (o.ok) b.classList.add('richtig'); else if (idx === Q.ans) b.classList.add('falsch'); }
      b.addEventListener('click', function () { if (Q.ans >= 0) return; Q.ans = idx; if (o.ok) Q.score++; frageZeigen(); });
      ops.appendChild(b);
    });
    L.appendChild(ops);
    if (fertig) { ok = it.o[Q.ans].ok; fb = el('p'); fb.appendChild(el('span', ok ? 'ok' : 'no', ok ? 'Richtig! ' : 'Nicht ganz. ')); L.appendChild(rich(fb, it.x)); }
  }
  if (fertig) {
    if (it.modell) A.appendChild(knopf('Im Modell zeigen', function () { setModell(it.modell); }));
    A.appendChild(knopf(Q.i + 1 < Q.items.length ? 'Weiter →' : 'Auswertung →', function () { Q.i++; Q.ans = -1; Q.res = null; frageZeigen(true); }, 'on'));
  }
  A.classList.add('knoepfe');
  platz(); if (neu) heim(700);
}

/* =====================================================================
   5. Kamera: Startansicht je Modell, freier Bildbereich
   ===================================================================== */
var view = { theta: 0, phi: 1.4, dist: 40, target: V(0, 0, 0) };
var kamAlt = { near: camera.near, far: camera.far };
camera.near = 0.5; camera.far = 1500;
var orbit = Kern.orbit(canvas, view, { minDist: 2.5, maxDist: 900 });
var festerFlug = false;   /* laufende Fahrt führt zur Startansicht */
var fitDist = 0, versatz = null, vZiel = [0, 0];   /* versatz: Verschiebung des Bildes (Pixel), läuft weich zu vZiel */
function kartenRand() {   /* -> Rechteck der offenen Karte oder null */
  var k = $('scard').classList.contains('show') ? $('scard') : $('info').classList.contains('show') ? $('info') : null;
  var r = k && k.getBoundingClientRect(); return r && r.height ? r : null;   /* Infokarte auf dem Handy ausgeblendet: null */
}
function bereich(w, h) {
  var tr = $('tools').getBoundingClientRect(), k = kartenRand(), r = bereichFuer(w, h, tr.top, tr.bottom, k && w < 1000 ? k.top : 0), neben, ueber, ext;
  if (!k || w < 1000) return r;
  /* Desktop: das Modell steht neben oder über der Karte, je nachdem, wo es größer bleibt */
  neben = Object.assign({}, r, { x0: Math.max(r.x0, k.right + 14) }); ueber = Object.assign({}, r, { y1: Math.max(r.y0 + 120, Math.min(r.y1, k.top - 10)) }); ext = ansichtVon(sid).ext;
  return abstandFuer(ext, neben, camera.fov, h) < abstandFuer(ext, ueber, camera.fov, h) ? neben : ueber;
}
function distFuer(w, h) { return abstandFuer(ansichtVon(sid).ext, bereich(w, h), camera.fov, h); }
function flug(theta, phi, dist, target, ms) {
  var dth = theta - view.theta; dth -= Math.round(dth / (2 * PI)) * 2 * PI;   /* kürzester Weg beim Drehen */
  orbit.anim = Kern.fahrt(view, { theta: view.theta + dth, phi: phi, dist: dist, target: target }, ms || 800); festerFlug = false;
  lv++;
}
function setzeHeim(k) {   /* Startansicht ohne Fahrt, k-facher Abstand */
  var a = ansichtVon(sid); fitDist = distFuer(window.innerWidth, window.innerHeight);
  view.theta = a.theta; view.phi = a.phi; view.dist = fitDist * k; view.target.set.apply(view.target, a.target); orbit.anim = null; lv++;
}
function heim(ms) {
  var a = ansichtVon(sid); fitDist = distFuer(window.innerWidth, window.innerHeight);
  flug(a.theta, a.phi, fitDist, V.apply(null, a.target), ms); festerFlug = true;
}
/* freier Bereich hat sich geändert (Karte auf oder zu): Bild verschieben und, wenn die Startansicht ruht, den Abstand anpassen */
function platz() {
  wzMessen();
  var w = window.innerWidth, h = window.innerHeight, r = bereich(w, h), d = distFuer(w, h);
  vZiel = [w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2];
  if (orbit.anim && festerFlug) { fitDist = d; heim(600); }
  else if (!orbit.anim && Math.abs(view.dist - fitDist) < 0.05 && Math.abs(d - fitDist) > 0.01) { fitDist = d; flug(view.theta, view.phi, d, view.target.clone(), 400); festerFlug = false; }
  lv++;
}
function versatzSetzen(w, h) { camera.setViewOffset(w, h, versatz[0], versatz[1], w, h); camera.updateProjectionMatrix(); }
function groesse(w, h) {
  if (!M) return;
  var r = bereich(w, h), d = distFuer(w, h);
  vZiel = [w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2]; versatz = vZiel.slice(); versatzSetzen(w, h);
  if (!orbit.anim && Math.abs(view.dist - fitDist) < 0.05) view.dist = d;
  fitDist = d;
  Kern.linienFlaeche($('leaders'), w, h);
  wzMessen(); lv++;
}
/* Handy: Höhe der Werkzeugleiste als --wz (Karten enden darüber) */
var wzBeob = null;
function wzLoeschen() {
  document.body.style.removeProperty('--wz');
  if (!document.body.getAttribute('style')) document.body.removeAttribute('style');
}
function wzMessen() {
  if (!window.matchMedia('(max-width:1000px)').matches) { wzLoeschen(); return; }
  document.body.style.setProperty('--wz', Math.ceil($('tools').getBoundingClientRect().height) + 'px');
}

/* =====================================================================
   6. Werkzeugleiste und Leiste (Reiter), Antippen
   ===================================================================== */
var reiter = null;
(function leiste() {
  LUPE_ORDER.forEach(function (k) { mBtn[k] = knopf(LUPE_SHORT[k], function () { setModell(k); }); mBtn[k].dataset.m = k; $('mZeile').appendChild(mBtn[k]); });
  var tabs = el('div', 'tabs'), panes = [el('div'), el('div'), el('div')], g, z;
  ['Schichten', 'Hilfe', 'Üben'].forEach(function (name, k) {
    var b = el('button', 'tab' + (k ? '' : ' on'), name); b.dataset.tab = k;
    b.addEventListener('click', function () { reiter(k); });
    tabs.appendChild(b);
  });
  reiter = function (k) {
    Array.prototype.forEach.call(tabs.children, function (x, i) { x.classList.toggle('on', i === k); });
    panes.forEach(function (p, i) { p.style.display = i === k ? '' : 'none'; });
    $('rail').scrollTop = 0;
  };
  $('rail').appendChild(tabs);
  panes.forEach(function (p, k) { if (k) p.style.display = 'none'; $('rail').appendChild(p); });
  panes[0].id = 'sListe';
  panes[1].appendChild(el('p', 'dis-intro', 'Kurz erklärt – tippe eine Karte an, sie erscheint unten.'));
  HILFE.forEach(function (c) {
    var d = el('div', 'dis'), s = el('span'); d.tabIndex = 0; d.dataset.card = c[0]; s.appendChild(el('b', '', c[1])); d.appendChild(s);
    d.addEventListener('click', function () { openHelp(c[0]); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter') openHelp(c[0]); });
    panes[1].appendChild(d);
  });
  panes[2].appendChild(el('p', 'dis-intro', 'Bei manchen Aufgaben tippst du die passende Schicht direkt im Modell an.'));
  g = el('div', 'pane-btn'); z = knopf('Neue Runde', function () { if (quiz) quizEnde(); else neueRunde(); }); z.id = 'bQuiz'; g.appendChild(z); panes[2].appendChild(g);
})();
wzMessen();
if (window.ResizeObserver) { wzBeob = new ResizeObserver(wzMessen); wzBeob.observe($('tools')); }

var ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function trefferAn(cx, cy) {
  var r = canvas.getBoundingClientRect();
  ndc.x = ((cx - r.left) / r.width) * 2 - 1; ndc.y = -((cy - r.top) / r.height) * 2 + 1;
  ray.setFromCamera(ndc, camera);
  var hits = ray.intersectObjects(M.gruppe.children.filter(function (o) { return o.visible; }), false);
  return hits.length ? hits[0].object.userData.t : null;
}
function getippt(t, cx, cy) {
  if (quiz) {
    var it = quiz.items[quiz.i]; if (!it || !it.find || quiz.res) return;
    if (cx !== undefined && (!t || t.id !== it.find.s)) {   /* dünne Schichten (Wachstumsfuge): im Umkreis von 9 Pixeln gelten sie als getroffen */
      for (var i = 0; i < 8; i++) { var n = trefferAn(cx + 9 * Math.cos(i * PI / 4), cy + 9 * Math.sin(i * PI / 4)); if (n && n.id === it.find.s) { t = n; break; } }
    }
    if (t) quizPick(t); return;
  }
  if (t && window.innerWidth <= 1000) reiter(0);
  waehle(t ? t.name : null);
}
function canvasKlick(e) { if (!orbit.dragged && App.ready && !nachFlug) getippt(trefferAn(e.clientX, e.clientY), e.clientX, e.clientY); }
function halt() { if (spin) setSpin(false); }
canvas.addEventListener('click', canvasKlick);
canvas.addEventListener('pointerdown', halt);

/* =====================================================================
   7. Beschriftung mit Führungslinien in zwei Spalten; Namen verdeckter Schichten sind blass (geprüft, sobald die Ansicht ruht)
   ===================================================================== */
var labelBox = $('labels'), leaderSvg = $('leaders'), LAB = [], pv = new THREE.Vector3(), lastKey = '', geprueft = true;
function labelListe() {   /* -> Teile mit Namen und Ankerpunkt */
  var da = {}, frei = !quiz || (quiz.items[quiz.i] ? quiz.items[quiz.i].find ? !!quiz.res : quiz.ans >= 0 : true);   /* beim Üben verrät die Beschriftung nichts */
  if (!frei || nachFlug) return [];
  return M.teile.filter(function (t) { if (!t.lab || da[t.name] || aus[t.name]) return false; da[t.name] = 1; return true; });
}
function schneiden(ax, ay, bx, by, cx, cy, dx, dy) {
  var o = function (px, py, qx, qy, rx, ry) { return (qx - px) * (ry - py) - (qy - py) * (rx - px); };
  return o(ax, ay, bx, by, cx, cy) * o(ax, ay, bx, by, dx, dy) < 0 && o(cx, cy, dx, dy, ax, ay) * o(cx, cy, dx, dy, bx, by) < 0;
}
function zurueckKnopf() {
  var z = $('atlasZurueck'), r = z && z.getBoundingClientRect(); return r && r.height ? [r.top - 4, r.bottom + 4] : null;
}
function verdeckt(t) {   /* liegt vor dem Ankerpunkt eine andere feste Schicht? */
  var p = V(t.lab[0], t.lab[1], t.lab[2]), d = p.distanceTo(camera.position);
  ray.set(camera.position, p.sub(camera.position).normalize());
  var h = ray.intersectObjects(M.teile.filter(function (x) { return x.mesh && x.mesh.visible && x.fest; }).map(function (x) { return x.mesh; }), false)[0];
  return !!h && h.distance < d - 0.35 && h.object.userData.t.name !== t.name;
}
function sichtPruefen() {
  geprueft = true;
  LAB.forEach(function (b) { if (b.t) b.blass(verdeckt(b.t)); });
}
function layoutLabels(w, h) {
  var key = [view.theta.toFixed(4), view.phi.toFixed(4), view.dist.toFixed(2), view.target.x.toFixed(2), view.target.y.toFixed(2), view.target.z.toFixed(2), versatz[0].toFixed(1), versatz[1].toFixed(1), w, h, lv].join('|');
  if (key === lastKey) { if (!geprueft) sichtPruefen(); return; }
  lastKey = key; geprueft = false;
  var narrow = w < 1000, r = bereich(w, h), cx = (r.x0 + r.x1) / 2, halb = ansichtVon(sid).halb * h / (2 * view.dist * Math.tan(camera.fov * PI / 360));
  var colL = Math.min(cx - 20, Math.max(r.x0 + r.labW + 4, cx - halb - 26)), colR = Math.max(cx + 20, Math.min(r.x1 - r.labW - 4, cx + halb + 26));
  var items = [], bot = r.y1 - (narrow ? 12 : 8);
  while (LAB.length < M.teile.length) LAB.push(neuesLabel());
  if (showLabels) labelListe().forEach(function (t) {
    pv.set(t.lab[0], t.lab[1], t.lab[2]).project(camera);
    var sx = (pv.x * 0.5 + 0.5) * w, sy = (-pv.y * 0.5 + 0.5) * h;
    if (pv.z > 1 || sx < r.x0 || sx > r.x1 || sy < r.y0 - 10 || sy > r.y1 + 20) return;
    items.push({ t: t, sx: sx, sy: sy, side: sx < cx ? 'l' : 'r' });
  });
  /* liegen fast alle Punkte auf einer Seite, wandern die äußersten auf die andere */
  ['l', 'r'].forEach(function (s) {
    var g = items.filter(function (i) { return i.side === s; }).sort(function (a, b) { return s === 'l' ? b.sx - a.sx : a.sx - b.sx; });
    while (g.length > items.length - g.length + 1) { g.shift().side = s === 'l' ? 'r' : 'l'; }
  });
  LAB.forEach(function (b, i) {
    var it = items[i], an = it ? '' : 'none'; b.el.style.display = an; b.ln.style.display = an; b.dot.style.display = an; b.t = it ? it.t : null;
    if (!it) return;
    b.nm.textContent = trennbar(it.t.name); b.el.className = 'lbl ' + it.side + (it.t.name === cur ? ' sel' : ''); b.blass(false);
    it.b = b; it.hh = b.el.offsetHeight;
  });
  ['l', 'r'].forEach(function (side) {
    var g = items.filter(function (it) { return it.side === side; }).sort(function (p, q) { return p.sy - q.sy; }), y = r.y0, ex = side === 'l' ? colL + 23 : colR - 23, i, rd, t, m, n, q;
    var sperre = narrow && side === 'r' ? zurueckKnopf() : null;   /* Handy: der Zurück-Knopf liegt in der rechten Spalte */
    function drin(it) { return sperre && it.ly + it.hh / 2 > sperre[0] && it.ly - it.hh / 2 < sperre[1]; }
    function stapeln() {   /* von oben nach unten ohne Überlappung (Höhe je Name verschieden, zweizeilig), dann von unten zurück */
      y = r.y0;
      g.forEach(function (it) { it.ly = Math.max(y + it.hh / 2, it.ly); if (drin(it)) it.ly = sperre[1] + it.hh / 2; y = it.ly + it.hh / 2 + 5; });
      for (i = g.length - 1, y = bot + 12; i >= 0; i--) { g[i].ly = Math.min(g[i].ly, y - g[i].hh / 2); if (drin(g[i])) g[i].ly = sperre[0] - g[i].hh / 2; y = g[i].ly - g[i].hh / 2 - 5; }
    }
    g.forEach(function (it) { it.ly = it.sy; }); stapeln();
    for (rd = 0, t = true; t && rd < 60; rd++) {   /* kreuzen sich zwei Linien, tauschen ihre Namen die Plätze */
      t = false;
      for (m = 0; m < g.length && !t; m++) for (n = m + 1; n < g.length && !t; n++) if (schneiden(g[m].sx, g[m].sy, ex, g[m].ly, g[n].sx, g[n].sy, ex, g[n].ly)) { q = g[m].ly; g[m].ly = g[n].ly; g[n].ly = q; g.sort(function (a, b) { return a.ly - b.ly; }); stapeln(); t = true; }
    }
  });
  items.forEach(function (it) {
    var b = it.b, li = it.side === 'l', lx = li ? colL : colR, ex = li ? lx + 7 : lx - 7;
    b.el.style.left = lx + 'px'; b.el.style.top = it.ly + 'px'; b.el.style.transform = li ? 'translate(-100%,-50%)' : 'translateY(-50%)';
    b.ln.setAttribute('points', it.sx + ',' + it.sy + ' ' + (ex + (li ? 16 : -16)) + ',' + it.ly + ' ' + ex + ',' + it.ly);
    var bw = Math.max(b.el.offsetWidth, b.el.scrollWidth), ue = li ? 4 - (lx - bw) : lx + bw - (w - 4);   /* lange Wörter (Oberschenkelknochen) nicht über den Bildrand */
    if (narrow && ue > 0) b.el.style.left = (li ? lx + ue : lx - ue) + 'px';
    b.dot.setAttribute('cx', it.sx); b.dot.setAttribute('cy', it.sy);
  });
}
function trennbar(n) { return n.replace(/(Oberschenkel|Kniescheiben|Knochen)(knochen|muskels|band|substanz)/g, '$1\u00AD$2'); }   /* lange Wörter dürfen in schmalen Spalten getrennt werden */
function neuesLabel() {
  var b = Kern.beschriftung(labelBox, leaderSvg, '', ''); b.nm = b.el.querySelector('b'); b.t = null;
  b.blass = function (an) { b.el.classList.toggle('dim', an); b.ln.style.opacity = b.dot.style.opacity = an ? '0.3' : ''; };
  return b;
}

/* =====================================================================
   8. Renderschleife, Aufbau, Abbau
   ===================================================================== */
var t0 = performance.now(), last = t0;
var App = window.KnochenApp = { ready: false, aufbauMs: 0, modell: setModell, treffer: function (x, y) { var t = trefferAn(x, y); return t && t.id; },
  schicht: function (id) { waehle(id ? M.teile.filter(function (t) { return t.id === id; })[0].name : null); },
  tippe: function (id) { getippt(M.teile.filter(function (t) { return t.id === id; })[0]); },
  stand: function () { return { modell: sid, schicht: cur, aus: Object.keys(aus).filter(function (k) { return aus[k]; }), theta: view.theta, phi: view.phi, dist: view.dist, fit: fitDist, target: view.target.toArray() }; },
  texte: function () { return LUPE_ORDER.map(function (s) { return { modell: s, titel: SZENEN[s].titel, intro: LUPE_INTRO[s], schichten: SZENEN[s].teile.map(function (t) { return { id: t.id, name: t.name, text: (LAYER_TXT[s] || {})[t.id] || '', dreiecke: t.wirt ? (t.wirt.ni - t.ab) / 3 : t.bis / 3 }; }) }; }); },
  fragen: function () { return { mcq: MCQ, find: FIND }; },
  quiz: function () { return quiz && { i: quiz.i, n: quiz.items.length, punkte: quiz.score, frage: quiz.items[quiz.i] || null, ans: quiz.ans, res: quiz.res && { ok: quiz.res.ok } }; } };
function loop(now) {
  var dt = Math.min(0.05, (now - last) / 1000), w = window.innerWidth, h = window.innerHeight; last = now;
  if (!M) return;
  if (orbit.anim) orbit.anim = Kern.fahrtSchritt(view, orbit.anim, now);
  if (!orbit.anim && nachFlug) { var f0 = nachFlug; nachFlug = null; f0(); }
  if (spin) view.theta += dt * 0.35;
  if (versatz && (versatz[0] !== vZiel[0] || versatz[1] !== vZiel[1])) {
    var f = 1 - Math.exp(-dt * 9), nah = Math.abs(versatz[0] - vZiel[0]) + Math.abs(versatz[1] - vZiel[1]) < 0.5;
    versatz = nah ? vZiel.slice() : [versatz[0] + (vZiel[0] - versatz[0]) * f, versatz[1] + (vZiel[1] - versatz[1]) * f];
    versatzSetzen(w, h);
  }
  Kern.kamera(camera, view);
  renderer.render(scene, camera);
  if (App.ready && versatz) layoutLabels(w, h);
}
organ.bild = loop; organ.groesse = groesse;
organ.abbauen = function () {
  abgebaut = true; nachFlug = null;
  document.body.classList.remove('ueben', 'frage');
  clearTimeout(Kern.toast._t);
  canvas.removeEventListener('click', canvasKlick); canvas.removeEventListener('pointerdown', halt);
  orbit.loesen();
  if (wzBeob) { wzBeob.disconnect(); wzBeob = null; }
  wzLoeschen();
  scene.children.filter(function (o) { return !o.isLight; }).forEach(function (o) { Kern.entsorgen(o, envTex); });
  camera.clearViewOffset(); camera.near = kamAlt.near; camera.far = kamAlt.far; camera.updateProjectionMatrix();
  LAB.forEach(function (b) { [b.el, b.ln, b.dot].forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); });
  labelBox.style.display = ''; leaderSvg.style.display = '';
  umg.bereich.innerHTML = '';
  $('bootBar').style.width = ''; $('bootSt').textContent = '';
  var tt = $('toast'); tt.classList.remove('show'); tt.innerHTML = '';
  delete window.KnochenApp;
};
$('bootBar').style.width = '30%';
return organ.laden().then(function () {
  if (abgebaut) return;
  zeigeModell(umg.von === 'skelett' && LUPE_SHORT[organ.wahl] ? organ.wahl : 'roehre');   /* aus dem Skelett: das dort gewählte Modell */
  setzeHeim(1); groesse(window.innerWidth, window.innerHeight);
  App.aufbauMs = Math.round(performance.now() - t0); App.ready = true;
}).catch(function (e) { if (abgebaut) return; console.error(e); $('bootSt').textContent = 'Fehler beim Aufbau: ' + e.message; });
}
Kern.organ('knochen', organ);
})();
