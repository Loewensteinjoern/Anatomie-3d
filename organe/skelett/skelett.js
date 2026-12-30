/* =====================================================================
   Skelett - Knochen, Knochenarten und Regionen
   App-Code zur Adresse #skelett, übernommen aus Jörns Einzeldatei skelett-knochenarten.html (Version 2.0): 228 Teile (180 Knochen, 48 Knorpel und Bandscheiben; Hüftbeine und Schambeinfuge aus tools/skelett/becken.js und erzeugen.js),
   sechs Knochenarten, Körperregionen, Üben (10 Fragen je Runde). Texte aus der Datei wörtlich, neue Texte von Jörn freigegeben: docs/freigaben/skelett-1-texte.md.
   Knochenaufbau (Lupe der Datei): eigene Ansicht #skelett/knochen (knochen.js), Kamerafahrt dorthin und zurück in Abschnitt 4b; Feld lupe der Knochenarten = Schnittmodell.
   Die Gelenke folgen in einem eigenen Schritt.
   Koordinaten wie im Körper (cm, Fußsohle bei y = 0): organ.start liefert dem Körper die Startansicht für die Kamerafahrt. Modelldaten: Kern.Formen.skelettdaten
   (organe/skelett/skelett-daten.js), ausgepackt von Kern.Formen.skelett.voll. Jeder Knochen hat ein eigenes Material; der Schädel zusätzlich Farben je Knoten, weil er
   platter und lufthaltiger Knochen zugleich ist. Prüfzugang window.SkelettApp.
   ===================================================================== */
(function () {
'use strict';
var PI = Math.PI, DEG = PI / 180;
/* =====================================================================
   Inhalte (Daten, getrennt vom Code)
   ===================================================================== */
var MARKUP = `<div id="title">
  <div class="kicker">Skelett &middot; Systema skeletale</div>
  <h1>Knochen, Knochenarten &amp; <em>Regionen</em></h1>
  <div class="sub">Trägt den Körper, schützt die Organe und macht mit Muskeln und Gelenken Bewegung möglich.</div>
</div>

<div class="panel" id="tools">
  <div class="trow">
    <span class="cap">Ausschnitt</span>
    <button id="cam0" class="gh on">Ganzes Skelett</button>
    <button id="cam1" class="gh">Kopf</button>
    <button id="cam2" class="gh">Brustkorb</button>
    <button id="cam3" class="gh">Becken</button>
    <button id="cam4" class="gh">Hand</button>
    <button id="cam5" class="gh">Fuß</button>
  </div>
  <div class="trow">
    <span class="cap">Ansicht</span>
    <button class="gh" data-view="vorn">Von vorn</button>
    <button class="gh" data-view="seite">Von der Seite</button>
    <button class="gh" data-view="hinten">Von hinten</button>
    <button class="gh" data-view="oben">Von oben</button>
    <span class="sep"></span>
    <button id="bLab" class="gh on">Beschriftung</button>
    <button id="bSpin" class="gh">Drehen</button>
    <button id="bAufbau" class="gh">Knochenaufbau</button>
  </div>
</div>

<div class="panel" id="rail"></div>

<div class="panel" id="legend"><h4>Legende</h4><div id="lgListe"></div></div>

<div class="panel" id="info">
  <button class="cls" id="bCls" aria-label="Schließen">&times;</button>
  <span class="lat" id="iLat"></span>
  <h3 id="iDe"></h3>
  <div class="tags" id="iTags"></div>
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
  ['aufgaben', 'Aufgaben des Skeletts', 'Das Skelett eines Erwachsenen besteht aus etwa 206 Knochen. Es stützt den Körper, schützt Organe wie Gehirn, Herz und Lunge und dient den Muskeln als Hebel. Im roten Knochenmark entstehen Blutzellen, außerdem speichern die Knochen Calcium und Phosphat.',
    'Knochen sind lebendes Gewebe. Sie werden ein Leben lang umgebaut.'],
  ['arten', 'Knochenarten', 'Knochen werden nach ihrer Form eingeteilt: Röhrenknochen, kurze, platte und unregelmäßige Knochen, dazu Sesambeine und lufthaltige Knochen. Die Form passt zur Aufgabe: Lange Knochen wirken als Hebel, platte schützen Organe.',
    'Nicht die Größe entscheidet, sondern die Form. Auch die Fingerglieder sind Röhrenknochen.'],
  ['druck', 'Pflege: Druckstellen', 'Wo Knochen dicht unter der Haut liegen, drückt das Körpergewicht das Gewebe zusammen. In Rückenlage sind vor allem Kreuzbein und Fersen gefährdet, in Seitenlage der große Rollhügel am Oberschenkel und der Außenknöchel, im Sitzen die Sitzbeine.',
    'Bleibt eine Rötung beim Fingertest bestehen, ist das ein Warnzeichen für einen Dekubitus.'],
  ['bruch', 'Pflege: Verdacht auf Knochenbruch', 'Sichere Zeichen sind eine deutliche Fehlstellung, eine abnorme Beweglichkeit, Knochenreiben oder sichtbare Knochenteile. Schmerz, Schwellung, Bluterguss und eingeschränkte Bewegung können auch andere Ursachen haben. Den betroffenen Körperteil ruhigstellen und ärztliche Hilfe holen.',
    'Sichere Zeichen nie absichtlich auslösen, also nicht am Körperteil bewegen, um zu prüfen.'],
  ['modell', 'So liest du das Modell', 'Tippe einen Knochen an, dann erscheinen Name, Knochenart und eine kurze Erklärung. Unter „Knochenarten“ leuchten alle Knochen einer Art in ihrer Farbe auf. Hellblau sind Knorpel und Bandscheiben, sie gehören nicht zu den Knochen. Der Schädel ist als ein Teil dargestellt, nur der Unterkiefer ist einzeln.',
    'Links und rechts gelten immer aus Sicht des Körpers, nicht aus deiner.']
];

/* ---- Wörtlich aus Jörns Datei ---- */
var TYPES=[
 {id:'roehre',n:'Röhrenknochen',lat:'Ossa longa',c:'#d9822b',short:'lang, mit Schaft und zwei Enden',lupe:'roehre',
  form:'Länger als breit. Ein **Schaft (Diaphyse)** verbindet zwei verdickte **Enden (Epiphysen)**.',
  aufbau:'Der Schaft ist ein Rohr aus fester **Kompakta**. Innen liegt die **Markhöhle** mit gelbem Knochenmark. Die Enden sind mit schwammartiger **Spongiosa** gefüllt und an den Gelenkflächen mit **Gelenkknorpel** überzogen.',
  fkt:'Röhrenknochen wirken als **Hebel**: Muskeln setzen an ihnen an und bewegen sie. Das Rohr ist leicht und trotzdem biegefest. Bei Kindern und Jugendlichen wachsen sie an der **Epiphysenfuge** in die Länge.',
  bsp:'Oberarm, Speiche, Elle, Oberschenkel, Schienbein, Wadenbein, Mittelhand- und Mittelfußknochen, Finger- und Zehenglieder.',
  pflege:'Bei älteren Menschen mit **Osteoporose** bricht nach einem Sturz häufig der **Oberschenkelhals**. Sturzprophylaxe schützt davor.',
  ex:['oberschenkel_l','oberarm_r','schienbein_l','mittelhand_3_r']},
 {id:'kurz',n:'Kurze Knochen',lat:'Ossa brevia',c:'#3b78c2',short:'würfelförmig, in Hand- und Fußwurzel',lupe:'kurz',
  form:'Etwa so lang wie breit und hoch – **würfel- oder quaderförmig**.',
  aufbau:'Außen nur eine **dünne Schicht Kompakta**, innen **Spongiosa** mit Knochenmark. Eine Markhöhle gibt es nicht.',
  fkt:'Sie liegen dicht gepackt in **Hand- und Fußwurzel**. Zusammen sind sie stabil, erlauben aber viele kleine Bewegungen und federn Stöße ab.',
  bsp:'Handwurzelknochen (z. B. Kahnbein, Mondbein, Kopfbein) und Fußwurzelknochen (z. B. Sprungbein, Fersenbein, Würfelbein, Keilbeine).',
  pflege:'Bei einem Sturz auf die ausgestreckte Hand bricht oft das **Kahnbein**. Der Bruch ist im Röntgenbild anfangs manchmal nicht zu sehen – Schmerzen im Handgelenk nach einem Sturz immer ernst nehmen.',
  ex:['handwurzel_kahnbein_r','handwurzel_kopfbein_l','fusswurzel_sprungbein_r','fusswurzel_wuerfelbein_l']},
 {id:'platt',n:'Platte Knochen',lat:'Ossa plana',c:'#3c9a52',short:'flach, schützen Organe',lupe:'platt',
  form:'**Flach und dünn**, oft leicht gewölbt.',
  aufbau:'Zwei Platten aus **Kompakta** – außen die **Lamina externa**, innen die **Lamina interna**. Dazwischen liegt Spongiosa, die man beim Schädel **Diploë** nennt.',
  fkt:'Sie **schützen Organe** wie Gehirn, Herz und Lunge und bieten großen Muskeln eine breite Ansatzfläche. In ihrem roten Knochenmark wird beim Erwachsenen viel Blut gebildet.',
  bsp:'Knochen des Schädeldachs, Brustbein, Rippen, Schulterblatt, Darmbeinschaufel des Hüftbeins.',
  pflege:'Für eine **Knochenmarkpunktion** wird meist der hintere Beckenkamm genutzt, seltener das Brustbein.',
  ex:['schaedel','brustbein','schulterblatt_l','rippe_6_r','hueftbein_l']},
 {id:'unregel',n:'Unregelmäßige Knochen',lat:'Ossa irregularia',c:'#8e57b5',short:'vielgestaltig, z. B. Wirbel',lupe:'unregel',
  form:'Sie passen in keine der anderen Gruppen – ihre **Form ist vielgestaltig**.',
  aufbau:'Außen **Kompakta**, innen **Spongiosa** mit rotem Knochenmark.',
  fkt:'Ein Wirbel trägt mit dem **Wirbelkörper** Gewicht, schützt mit dem **Wirbelbogen** das Rückenmark und bietet mit seinen **Fortsätzen** Ansatzpunkte für Muskeln und Bänder.',
  bsp:'Wirbel, Kreuzbein, Steißbein, Unterkiefer, Zungenbein.',
  pflege:'Bei **Osteoporose** können Wirbelkörper einbrechen. Folgen sind Rückenschmerzen, ein Rundrücken und eine Abnahme der Körpergröße.',
  ex:['wirbel_L3','wirbel_C2','kreuzbein','unterkiefer']},
 {id:'sesam',n:'Sesambeine',lat:'Ossa sesamoidea',c:'#d1435b',short:'in eine Sehne eingelagert',lupe:'sesam',
  form:'Rundlich bis oval, meist klein – benannt nach dem Sesamkorn.',
  aufbau:'In eine **Sehne eingelagert**. Außen Kompakta, innen Spongiosa; die Gelenkfläche ist mit Knorpel überzogen.',
  fkt:'Sie schützen die Sehne vor Reibung und **verlängern den Hebel** des Muskels. Die **Kniescheibe** liegt in der Sehne des vierköpfigen Oberschenkelmuskels und verbessert die Kraftübertragung beim Strecken des Knies.',
  bsp:'Kniescheibe (größtes Sesambein), Erbsenbein der Handwurzel, kleine Sesambeine am Großzehengrundgelenk (im Modell nicht dargestellt).',
  pflege:'Bricht die Kniescheibe nach einem Sturz auf das Knie, kann das Bein oft **nicht mehr aktiv gestreckt** werden.',
  ex:['kniescheibe_l','kniescheibe_r','handwurzel_erbsenbein_l']},
 {id:'luft',n:'Lufthaltige Knochen',lat:'Ossa pneumatica',c:'#20a6b8',short:'mit luftgefüllten Höhlen',lupe:'luft',
  form:'Sie enthalten **luftgefüllte Hohlräume**, die mit Schleimhaut ausgekleidet sind.',
  aufbau:'Dünne Knochenwände umschließen die **Nasennebenhöhlen**. Die Hohlräume sind mit der Nasenhöhle verbunden.',
  fkt:'Die Hohlräume machen den Schädel **leichter** und dienen als **Resonanzraum** für die Stimme.',
  bsp:'Stirnbein (Stirnhöhle), Oberkiefer (Kieferhöhle), Keilbein (Keilbeinhöhle) und Siebbein (Siebbeinzellen). Keil- und Siebbein liegen innen im Schädel und sind im Modell nicht zu sehen.',
  pflege:'Bei einer Erkältung kann die Schleimhaut anschwellen und Sekret staut sich: eine **Nasennebenhöhlenentzündung (Sinusitis)** mit Druckgefühl über Stirn oder Wangen.',
  ex:[]}
];
var TI={};TYPES.forEach(function(t){TI[t.id]=t;});
var TYP_OF={roehre:'roehre',kurz:'kurz',platt:'platt',unregelmaessig:'unregel',sesam:'sesam'};
var ANCH_LUFT=[{t:'Stirnbein (Stirnhöhle)',p:[0,-9.3,168.0]},{t:'Oberkiefer (Kieferhöhle)',p:[-2.6,-8.9,161.6]}];
var BONE_TXT=[
 ['schaedel','Der Schädel schützt das Gehirn und bildet das Gesicht. Die Knochen des Schädeldachs sind über **Nähte** fest miteinander verbunden. Stirnbein und Oberkiefer enthalten Nasennebenhöhlen.'],
 ['unterkiefer','Der einzige bewegliche Schädelknochen. Mit dem Schläfenbein bildet er das **Kiefergelenk**.'],
 ['zungenbein','Hängt frei in Muskeln und Bändern am Hals – ohne Gelenk zu einem anderen Knochen.'],
 ['wirbel_C1','Der 1. Halswirbel (**Atlas**) ist ein Ring ohne Wirbelkörper und trägt den Kopf.'],
 ['wirbel_C2','Der 2. Halswirbel (**Axis**) hat einen Zahn (Dens), um den sich der Atlas beim Kopfdrehen bewegt.'],
 ['wirbel_C','Halswirbel: klein und sehr beweglich.'],
 ['wirbel_T','Brustwirbel: An ihnen setzen die Rippen an.'],
 ['wirbel_L','Lendenwirbel: die größten Wirbel – sie tragen das meiste Gewicht.'],
 ['bandscheibe','**Kein Knochen:** Die Bandscheibe ist eine Scheibe aus Faserknorpel zwischen zwei Wirbelkörpern und fängt Stöße ab.'],
 ['kreuzbein','Aus fünf verschmolzenen Wirbeln. Es verbindet die Wirbelsäule mit dem Becken.'],
 ['steissbein','Aus 3 bis 5 kleinen, verschmolzenen Wirbeln – der Rest einer Schwanzwirbelsäule.'],
 ['brustbein','Platter Knochen vorn am Brustkorb. Bei der **Herzdruckmassage** wird auf die untere Hälfte des Brustbeins gedrückt.'],
 ['rippenknorpel','**Kein Knochen:** Rippenknorpel verbindet die Rippen mit dem Brustbein und macht den Brustkorb elastisch für die Atmung.'],
 ['rippe','12 Rippenpaare: Die Rippen 1 bis 7 sind direkt über Knorpel mit dem Brustbein verbunden, 8 bis 10 über den Rippenbogen, 11 und 12 enden frei.'],
 ['schluesselbein','S-förmig gebogen, verbindet Brustbein und Schulterblatt. Bricht häufig bei Stürzen auf die Schulter.'],
 ['schulterblatt','Dreieckiger platter Knochen auf der Rückseite des Brustkorbs. Seine Gelenkpfanne bildet mit dem Oberarmkopf das **Schultergelenk**.'],
 ['oberarm','Der längste Knochen des Arms. Oben bildet sein Kopf das Schultergelenk, unten ist er am Ellenbogengelenk beteiligt.'],
 ['speiche','Liegt auf der **Daumenseite** des Unterarms. Bei einem Sturz auf die Hand bricht sie häufig nahe am Handgelenk.'],
 ['elle','Liegt auf der **Kleinfingerseite** des Unterarms. Ihr oberes Ende bildet den tastbaren Ellenbogenhöcker.'],
 ['handwurzel','Einer von 8 Handwurzelknochen, die in zwei Reihen angeordnet sind.'],
 ['mittelhand','Einer von 5 Mittelhandknochen.'],
 ['finger','Der Daumen hat 2 Glieder, die anderen Finger haben 3.'],
 ['hueftbein','Aus drei verschmolzenen Knochen: **Darmbein, Sitzbein und Schambein**. Seine Pfanne bildet mit dem Oberschenkelkopf das **Hüftgelenk**.'],
 ['oberschenkel','Der längste und kräftigste Knochen des Körpers. Sein Hals verbindet Kopf und Schaft.'],
 ['kniescheibe','Das größte **Sesambein** – eingelagert in die Sehne des vierköpfigen Oberschenkelmuskels.'],
 ['schienbein','Trägt das Körpergewicht im Unterschenkel. Seine Vorderkante liegt direkt unter der Haut.'],
 ['wadenbein','Schlanker Knochen außen am Unterschenkel. Unten bildet er den **Außenknöchel**.'],
 ['fusswurzel_fersenbein','Der größte Fußwurzelknochen. Die Ferse ist bei bettlägerigen Menschen eine typische Stelle für einen **Dekubitus**.'],
 ['fusswurzel','Einer von 7 Fußwurzelknochen.'],
 ['mittelfuss','Einer von 5 Mittelfußknochen. Mit der Fußwurzel bilden sie das Fußgewölbe.'],
 ['zehe','Die Großzehe hat 2 Glieder, die anderen Zehen haben 3.']
];
var REGIONS=[['Schädel','Schädel'],['Wirbelsaeule','Wirbelsäule'],['Brustkorb','Brustkorb'],['Schultergürtel','Schultergürtel'],['Arm','Arm'],['Hand','Hand'],['Becken','Becken'],['Bein','Bein'],['Fuß','Fuß']];
/* vier der zwölf Fragen der Datei; die Fragen zum Knochenaufbau folgen mit den Schnittmodellen */
var MCQ=[
 {q:'Was ist ein Sesambein?',o:['ein Knochen, der in eine Sehne eingelagert ist','ein besonders kurzer Röhrenknochen','ein Knochen mit einer Luftkammer','ein Knochen aus mehreren verschmolzenen Wirbeln'],x:'Sesambeine wie die **Kniescheibe** liegen in einer Sehne.',l:'sesam'},
 {q:'Welcher Knochen enthält eine Nasennebenhöhle?',o:['der Oberkiefer','das Schienbein','das Brustbein','das Kahnbein'],x:'Im **Oberkiefer** liegt die Kieferhöhle, die größte Nasennebenhöhle.',l:'luft'},
 {q:'Welcher Knochen gehört zu den kurzen Knochen?',o:['das Kahnbein der Hand','der Oberschenkelknochen','das Schulterblatt','der Lendenwirbel'],x:'Das **Kahnbein** ist ein Handwurzelknochen – ein kurzer Knochen.',l:'kurz'},
 {q:'Welche Aufgabe haben die platten Knochen des Schädeldachs vor allem?',o:['Sie schützen das Gehirn.','Sie wirken als Hebel für Bewegungen.','Sie speichern Luft für die Stimme.','Sie federn Stöße beim Gehen ab.'],x:'Platte Knochen **schützen Organe** – das Schädeldach schützt das Gehirn.',l:'platt'}
];
var FIND=[
 {t:'roehre',q:'Tippe im Skelett einen Röhrenknochen an.'},{t:'kurz',q:'Tippe im Skelett einen kurzen Knochen an.'},
 {t:'platt',q:'Tippe im Skelett einen platten Knochen an.'},{t:'unregel',q:'Tippe im Skelett einen unregelmäßigen Knochen an.'},
 {t:'sesam',q:'Tippe im Skelett ein Sesambein an.'}
];
var ASSIGN=['oberschenkel_l','oberarm_l','schienbein_r','handwurzel_kahnbein_l','fusswurzel_sprungbein_l','brustbein','schulterblatt_r','rippe_4_l','wirbel_L2','wirbel_T6','unterkiefer','kniescheibe_r','kreuzbein','mittelhand_2_l'];
/* ---- Ende der Texte aus Jörns Datei ---- */
/* Rippen 11 und 12 enden frei: eigener Text für ihren Knorpel (mit Jörn abgestimmte Korrektur, steht vor dem allgemeinen Eintrag rippenknorpel) */
BONE_TXT.unshift(['rippenknorpel_11', '**Kein Knochen:** Die Rippen 11 und 12 enden frei in der Bauchwand. Ihre Spitzen sind mit Knorpel überzogen.'],
  ['rippenknorpel_12', '**Kein Knochen:** Die Rippen 11 und 12 enden frei in der Bauchwand. Ihre Spitzen sind mit Knorpel überzogen.'],
  /* fehlt in Jörns Datei, ergänzt in tools/skelett/erzeugen.js */
  ['schambeinfuge', '**Kein Knochen:** Die Schambeinfuge ist eine Scheibe aus Faserknorpel. Sie verbindet vorn die beiden Schambeine und schließt so den Beckenring.']);

/* Farben der Datei; DUNKEL = Hintergrund der App (dorthin verblassen die nicht gewählten Knochen) */
var FARBE = { bone: 0xE6DAC2, cart: 0xA9C6D6, disc: 0x9CBDD0 }, F_WAHL = 0xF2C230, F_REGION = 0x3E9A9E, DUNKEL = 0x16262D;

/* =====================================================================
   Startansicht (auch für die Kamerafahrt aus dem Körper)
   ===================================================================== */
var KAMERA_FOV = 38;                               /* wie die Kamera des Rahmens */
var UEBERSICHT = { ext: [60, 180], halb: 30, ziel: [0, 87, 0], theta: 20 * DEG, phi: 84 * DEG };
/* freier Bereich für das Modell; karte = Rand einer offenen Karte (Desktop: rechte Kante, Handy: Oberkante) oder 0 */
function bereichFuer(w, h, toolsOben, toolsUnten, karte) {
  if (w < 1000) return { x0: 0, x1: w, y0: karte ? 56 : 78, y1: karte ? Math.max(150, karte - 8) : Math.max(260, (toolsOben > 100 ? toolsOben : h * 0.6) - 6), labW: 104, fit: karte ? 20 : 70 };
  return { x0: karte && w >= 1100 ? karte + 14 : 290, x1: w - 22, y0: Math.max(76, Math.ceil(toolsUnten) + 6), y1: h - 30, labW: 142, fit: 100 };
}
function abstandFuer(ext, r, fov, h) {
  var th = Math.tan(fov * PI / 360);
  var pxcm = Math.min((r.y1 - r.y0) / ext[1], Math.max(60, r.x1 - r.x0 - 2 * r.fit) / ext[0]);
  return h / (2 * th * Math.max(pxcm, 0.5));
}
/* Werkzeugleiste vor dem Aufbau (noch nicht im DOM): Höhe gemessen bei 1280 x 800 und 390 x 844; kommen Zeilen oder Knöpfe dazu, neu messen */
var WERKZEUG_H = { desktop: 80, handy: 98 };
function werkzeugRand(w, h) {
  if (w <= 1000) { var u = h - 6 - Math.floor(0.34 * h * 64) / 64; return { oben: u - WERKZEUG_H.handy, unten: u }; }
  return { oben: 18, unten: 18 + WERKZEUG_H.desktop };
}
var organ = { renderer: {}, aufbauen: aufbauen };
organ.start = function (w, h) {
  var t = werkzeugRand(w, h), r = bereichFuer(w, h, t.oben, t.unten, 0);
  return { theta: UEBERSICHT.theta, phi: UEBERSICHT.phi, dist: abstandFuer(UEBERSICHT.ext, r, KAMERA_FOV, h), target: UEBERSICHT.ziel.slice(),
    versatz: [w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2] };
};

function boneTxt(id) { for (var i = 0; i < BONE_TXT.length; i++) if (id.indexOf(BONE_TXT[i][0]) === 0) return BONE_TXT[i][1]; return ''; }
/* „Schlüsselbein (Clavicula) (links)“ -> { de: 'Schlüsselbein', lat: 'Clavicula', seite: 'links' }; Zusätze ohne lateinischen Namen (C3, 1. Halswirbel) bleiben im Namen */
function nameTeile(n) {
  var s = /^(.*) \((links|rechts)\)$/.exec(n), seite = s ? s[2] : '', rest = s ? s[1] : n, l = /^(.*) \(([^)]*)\)$/.exec(rest);
  if (l && !/\d/.test(l[2])) return { de: l[1], lat: l[2], seite: seite };
  return { de: rest, lat: '', seite: seite };
}
function mische(a, b, f) {   /* Farben (0xRRGGBB) mischen */
  var o = 0; [16, 8, 0].forEach(function (s) { o |= Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f) << s; }); return o;
}
function farbzahl(c) { return parseInt(c.slice(1), 16); }

function aufbauen(umg) {
var canvas = umg.canvas, renderer = umg.renderer, scene = umg.szene, camera = umg.kamera, envTex = umg.envTex;
umg.bereich.innerHTML = MARKUP;

var abgebaut = false;
var $ = function (id) { return document.getElementById(id); };
var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
var setLoad = function (f, t) { $('bootBar').style.width = Math.round(f * 100) + '%'; if (t) $('bootSt').textContent = t; return new Promise(function (r) { setTimeout(r, 0); }); };
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
function leeren(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
function rich(e, t) { t.split('**').forEach(function (s, i) { if (s) e.appendChild(i % 2 ? el('b', '', s) : document.createTextNode(s)); }); return e; }   /* **fett** */
function knopf(txt, fn, cls) { var b = el('button', cls || 'gh', txt); b.addEventListener('click', fn); return b; }

/* =====================================================================
   1. Modell: 228 Teile aus den Modelldaten
   ===================================================================== */
var root = new THREE.Group(); root.name = 'Skelett'; scene.add(root);
var OB = [], OI = {}, tris = { gesamt: 0 };
async function bauen() {
  await setLoad(0.15, 'Skelett'); if (abgebaut) return;
  var D = await Kern.formLaden('skelettdaten'); if (abgebaut) return;
  await setLoad(0.5); if (abgebaut) return;
  var teile = await Kern.Formen.skelett.voll(D); if (abgebaut) return;
  teile.forEach(function (t, k) {
    var d = t.def, schaedel = d.id === 'schaedel', m = Kern.mat(FARBE[d.mat], { rough: 0.8, env: 0.2, vc: schaedel }, envTex), P = Kern.Formen.skelett.punkt;
    if (schaedel) t.geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(d.nv * 3), 3));
    m.name = d.id;
    var o = { k: k, id: d.id, name: d.name, nt: nameTeile(d.name), typ: d.typ, gruppe: d.gruppe, mat: d.mat, t: TYP_OF[d.typ] || null, flags: schaedel ? t.flags : null,
      c: P(d.c), lo: [d.lo[0], d.lo[2], -d.hi[1]], hi: [d.hi[0], d.hi[2], -d.lo[1]], mesh: new THREE.Mesh(t.geo, m) };
    o.mesh.name = d.name; o.mesh.userData.k = k; root.add(o.mesh);
    OB.push(o); OI[d.id] = o; tris.gesamt += d.ni / 3;
  });
  await setLoad(0.95); if (abgebaut) return;
}

/* =====================================================================
   2. Zustand und Farben (Regeln der Datei: Knochenart, alle Arten, Region, Auswahl)
   ===================================================================== */
var S = { type: null, all: false, sel: -1, iso: false, region: null }, showLabels = true, spin = false, lv = 0;   /* lv: Version für die Beschriftung */
/* Gehört der Knochen zur Art? -2 = nein, -1 = ganz, sonst Bit der Teilfläche */
function member(o, tid) {
  if (!tid) return -2;
  if (o.id === 'schaedel') return tid === 'platt' ? 0 : tid === 'luft' ? 1 : -2;
  return o.t === tid ? -1 : -2;
}
function stil(o) {   /* -> { farbe, bit, farbeBit }: farbeBit gilt für die Teilfläche bit */
  var g = FARBE[o.mat], m;
  if (o.k === S.sel) return { farbe: mische(g, F_WAHL, 0.8) };
  if (S.all) {
    if (o.id === 'schaedel') return { farbe: farbzahl(TI.platt.c), bit: 1, farbeBit: farbzahl(TI.luft.c) };
    return { farbe: o.t ? farbzahl(TI[o.t].c) : g };
  }
  if (S.type) {
    m = member(o, S.type);
    if (m === -2) return { farbe: mische(g, DUNKEL, 0.62) };
    var h = mische(g, farbzahl(TI[S.type].c), 0.92);
    return m < 0 ? { farbe: h } : { farbe: mische(g, DUNKEL, 0.5), bit: m, farbeBit: h };
  }
  if (S.region) return { farbe: o.gruppe === S.region ? mische(g, F_REGION, 0.45) : mische(g, DUNKEL, 0.55) };
  return { farbe: g };
}
function einfaerben() {
  OB.forEach(function (o) {
    var s = stil(o);
    o.mesh.visible = !(S.iso && S.sel >= 0 && o.k !== S.sel);
    if (!o.flags) { o.mesh.material.color.copy(Kern.srgb(s.farbe)); return; }
    var a = o.mesh.geometry.attributes.color, c0 = Kern.srgb(s.farbe), c1 = s.bit === undefined ? c0 : Kern.srgb(s.farbeBit);
    for (var i = 0; i < o.flags.length; i++) { var c = s.bit !== undefined && (o.flags[i] >> s.bit) & 1 ? c1 : c0; a.setXYZ(i, c.r, c.g, c.b); }
    a.needsUpdate = true;
  });
  lv++;
}
function artName(o) { return o.id === 'schaedel' ? 'Platter und lufthaltiger Knochen' : o.t ? TI[o.t].n : 'Knorpel – kein Knochen'; }
function ohneSeite(o) { return o.name.replace(/ \((links|rechts)\)/, ''); }

function legende() {
  var L = leeren($('lgListe'));
  function zeile(c, t) { var p = el('p'), i = el('i'); i.style.background = c; p.appendChild(i); p.appendChild(document.createTextNode(t)); L.appendChild(p); }
  if (S.all) TYPES.forEach(function (t) { zeile(t.c, t.n); });
  else if (S.type) zeile(TI[S.type].c, TI[S.type].n);
  else zeile('#e6dac2', 'Knochen');
  zeile('#a9c6d6', 'Knorpel (kein Knochen)');
  if (S.sel >= 0) zeile('#f2c230', 'ausgewählter Knochen');
  railHoehe(window.innerWidth);
}
/* Knöpfe und Zeilen der Leiste nach dem Zustand */
var tBtn = {}, rBtn = {}, zeilen = {};
function leisteStand() {
  Object.keys(tBtn).forEach(function (k) { tBtn[k].classList.toggle('on', k === S.type); });
  Object.keys(rBtn).forEach(function (k) { rBtn[k].classList.toggle('on', k === S.region); });
  Object.keys(zeilen).forEach(function (k) { zeilen[k].classList.toggle('sel', +k === S.sel); });
  $('bAll').classList.toggle('on', S.all);
}
function nachziehen() { einfaerben(); legende(); leisteStand(); }

/* ---- Einzelner Knochen ---- */
function selectBone(k, flug) {
  if (quiz) return;
  S.sel = k; if (k < 0) S.iso = false;
  if (k >= 0 && S.region && OB[k].gruppe !== S.region) S.region = null;
  nachziehen();
  if (k < 0) { $('info').classList.remove('show'); platz(); return; }
  closeCard(true); knochenKarte(); platz();
  if (flug) zuKnochen([OB[k]], { minR: OB[k].mat === 'bone' ? 6 : 5 });
}
function knochenKarte() {
  var o = OB[S.sel], T = leeren($('iTags')), K = leeren($('iKn')), rg = REGIONS.filter(function (r) { return r[0] === o.gruppe; })[0];
  function tag(t, c) { var s = el('span', 'tag', t); if (c) s.style.borderColor = c; T.appendChild(s); }
  $('iLat').textContent = o.nt.lat;
  $('iDe').textContent = o.nt.de + (o.nt.seite ? ' (' + o.nt.seite + ')' : '');
  if (o.id === 'schaedel') { tag('Platter Knochen', TI.platt.c); tag('Lufthaltiger Knochen', TI.luft.c); }
  else if (o.t) tag(TI[o.t].n, TI[o.t].c); else tag('Knorpel – kein Knochen', '#a9c6d6');
  if (rg) tag(rg[1]);
  rich(leeren($('iTx')), boneTxt(o.id));
  K.appendChild(knopf('Heranzoomen', function () { zuKnochen([o], { minR: 6 }); }));
  K.appendChild(knopf(S.iso ? 'Alle Knochen zeigen' : 'Nur diesen Knochen zeigen', function () { S.iso = !S.iso; einfaerben(); knochenKarte(); if (S.iso) zuKnochen([o], { minR: 6 }); }, S.iso ? 'gh on' : 'gh'));
  K.appendChild(knopf('Auswahl aufheben', function () { selectBone(-1); }));
  if (o.id === 'schaedel') {
    K.appendChild(knopf('Aufbau: platter Knochen', function () { aufbauOeffnen('platt'); })); K.appendChild(knopf('Aufbau: lufthaltiger Knochen', function () { aufbauOeffnen('luft'); }));
  } else if (o.t) K.appendChild(knopf('Aufbau ansehen', function () { aufbauOeffnen(TI[o.t].lupe); }));
  $('info').classList.add('show'); $('info').scrollTop = 0;
}
/* ---- Knochenarten ---- */
function setType(tid) {
  if (quiz) quizEnde();
  S.type = tid; S.all = false; S.region = null; S.iso = false; S.sel = -1; $('info').classList.remove('show');
  setSpin(false); nachziehen();
  if (!tid) { closeCard(); gehe(0); return; }
  typKarte(TI[tid]); platz();
  var F = { roehre: [['oberschenkel_l', 'kniescheibe_l'], 25, 22], platt: [['brustbein', 'schulterblatt_l', 'rippe_7_l', 'rippe_7_r'], 20, 10], unregel: [['wirbel_T12', 'wirbel_L5', 'kreuzbein'], 55, 14],
    sesam: [['kniescheibe_l', 'kniescheibe_r', 'handwurzel_erbsenbein_l'], 18, 20], kurz: [['handwurzel_kopfbein_l', 'handwurzel_kahnbein_l'], 20, 9], luft: [['schaedel'], 28, 10] }[tid];
  zuKnochen(F[0].map(function (id) { return OI[id]; }), { az: F[1], minR: F[2] });
}
function typKarte(t) {
  var L = $('sLead'), A, au = el('div', 'knoepfe auf');
  karte(t.lat, t.n);
  function blk(h, txt) { var d = el('div', 'blk'); d.appendChild(el('h5', '', h)); d.appendChild(rich(el('p'), txt)); L.appendChild(d); return d; }
  blk('Form', t.form); blk('Aufbau', t.aufbau).appendChild(au); blk('Aufgabe', t.fkt);
  au.appendChild(knopf('Aufbau ansehen', function () { aufbauOeffnen(t.lupe); }));
  var b = blk('Beispiele', t.bsp), ex = el('div', 'knoepfe');
  t.ex.forEach(function (id) { var o = OI[id]; ex.appendChild(knopf(id === 'schaedel' ? 'Schädeldach' : o.nt.de + (o.nt.seite ? ' (' + o.nt.seite + ')' : ''), function () { selectBone(o.k, true); })); });
  if (ex.firstChild) b.appendChild(ex);
  A = $('sAfter'); A.appendChild(el('h5', '', 'Pflege')); A.appendChild(rich(el('p'), t.pflege));
}
function setAll(an) {
  if (quiz) quizEnde();
  S.all = an; S.type = null; S.region = null; S.sel = -1; S.iso = false; $('info').classList.remove('show');
  nachziehen();
  if (!an) { closeCard(); return; }
  karte('Skelett', 'Knochenarten');
  $('sLead').appendChild(rich(el('p'), 'Alle Knochen sind nach ihrer Art eingefärbt. Die **Legende** nennt die Farben. Im Schädel ist der lufthaltige Bereich extra markiert.'));
  platz(); gehe(0);
}
/* ---- Körperregionen ---- */
function setRegion(g) {
  if (quiz) quizEnde();
  S.region = S.region === g ? null : g; S.type = null; S.all = false; S.iso = false; S.sel = -1;
  $('info').classList.remove('show'); closeCard(); setSpin(false);
  regionListe(); nachziehen();
  if (S.region) zuKnochen(OB.filter(function (o) { return o.gruppe === S.region; }), { az: g === 'Wirbelsaeule' ? 60 : 20 }); else gehe(0);
}
function regionListe() {
  var W = leeren($('rListe')); zeilen = {};
  if (!S.region) return;
  OB.filter(function (o) { return o.gruppe === S.region; }).forEach(function (o) {
    var r = el('div', 'row'), sw = el('span', 'sw'), nm = el('span', 'nm'); r.tabIndex = 0;
    sw.style.background = o.t ? TI[o.t].c : '#a9c6d6'; nm.appendChild(el('b', '', o.nt.de + (o.nt.seite ? ' (' + o.nt.seite + ')' : ''))); if (o.nt.lat) nm.appendChild(el('i', '', o.nt.lat));
    r.appendChild(sw); r.appendChild(nm);
    r.addEventListener('click', function () { selectBone(o.k, true); });
    r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectBone(o.k, true); } });
    zeilen[o.k] = r; W.appendChild(r);
  });
}

/* ---- Karte (Knochenart, Hilfe, Üben) ---- */
function karte(kick, titel) {
  $('info').classList.remove('show');
  $('sKick').textContent = kick; $('sTitle').textContent = titel; leeren($('sLead')); leeren($('sAfter'));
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
  if (S.sel >= 0) { S.sel = -1; S.iso = false; nachziehen(); }
  karte('Hilfekarte', c[1]);
  $('sLead').textContent = c[2];
  $('sAfter').appendChild(el('h5', '', 'Merke')); $('sAfter').appendChild(el('p', '', c[3]));
  document.querySelectorAll('.dis[data-card]').forEach(function (d) { d.classList.toggle('on', d.dataset.card === key); });
  platz();
}
$('sClose').onclick = function () { if (quiz) quizEnde(); else closeCard(); };
$('bCls').onclick = function () { selectBone(-1); };
$('bLab').onclick = function () {
  showLabels = !showLabels; this.classList.toggle('on', showLabels);
  labelBox.style.display = leaderSvg.style.display = showLabels ? '' : 'none'; lv++;
};
function setSpin(an) { spin = an; $('bSpin').classList.toggle('on', an); }
$('bSpin').onclick = function () { setSpin(!spin); };

/* =====================================================================
   3. Üben: 10 Fragen je Runde (3 im Skelett finden, 4 Wissensfragen, 3 Knochenart zuordnen), gemischt.
   Math.random nur hier, bei der Auswahl und Reihenfolge der Fragen.
   ===================================================================== */
var quiz = null;   /* { items, i, score, ans, res } */
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function qAssign() {
  var o = OI[pick(ASSIGN)], t = TI[o.t], opts = shuffle(TYPES.filter(function (x) { return x.id !== t.id && x.id !== 'luft'; })).slice(0, 3).concat([t]);
  return { k: 'Knochenart', q: 'Zu welcher Knochenart gehört: „' + ohneSeite(o) + '“?', o: shuffle(opts.map(function (x) { return { t: x.n, ok: x.id === t.id }; })), x: '**' + ohneSeite(o) + '**: ' + t.n + ' – ' + t.short + '.', bone: o.k };
}
function neueRunde() {
  var list = [], seen = {}, a, n;
  shuffle(FIND.slice()).slice(0, 3).forEach(function (x) { list.push({ k: 'Im Skelett finden', q: x.q, find: x.t }); });
  MCQ.forEach(function (m) { list.push({ k: 'Knochenarten', q: m.q, o: shuffle(m.o.map(function (t, i) { return { t: t, ok: i === 0 }; })), x: m.x }); });
  for (n = 0; n < 3; n++) { do { a = qAssign(); } while (seen[a.q]); seen[a.q] = 1; list.push(a); }
  quiz = { items: shuffle(list), i: 0, score: 0, ans: -1, res: null };
  $('bQuiz').textContent = 'Üben beenden'; $('bQuiz').classList.add('on');
  setSpin(false); frageZeigen(true);
}
function quizEnde() {
  quiz = null; $('bQuiz').textContent = 'Neue Runde'; $('bQuiz').classList.remove('on');
  document.body.classList.remove('ueben', 'frage');
  S.sel = -1; S.type = null; S.all = false; S.region = null; S.iso = false; regionListe(); nachziehen(); closeCard();
}
function quizPick(o) {
  var it = quiz.items[quiz.i], ok = member(o, it.find) > -2;
  quiz.res = { ok: ok, o: o }; if (ok) quiz.score++;
  S.sel = o.k; S.type = it.find; nachziehen(); frageZeigen();
}
function frageZeigen(neu) {
  var Q = quiz, L, A, it;
  if (neu) {   /* neue Frage: Skelett ohne Einfärbung */
    S.sel = -1; S.type = null; S.all = false; S.region = null; S.iso = false; regionListe(); nachziehen();
    if (aktiv !== 0 || !fern()) gehe(0);
  }
  if (Q.i >= Q.items.length) {
    document.body.classList.remove('ueben', 'frage');
    karte('Geschafft', Q.score + ' von ' + Q.items.length + ' richtig');
    $('sLead').appendChild(rich(el('p'), Q.score >= 8 ? '**Sehr gut!** Du kennst die Knochenarten.' : Q.score >= 6 ? '**Gut gemacht!** Schau dir die Knochenarten, bei denen du unsicher warst, noch einmal im Modell an.'
      : 'Sieh dir die Knochenarten noch einmal in Ruhe an – dann versuch eine neue Runde.'));
    A = $('sAfter'); A.classList.add('knoepfe'); A.appendChild(knopf('Neue Runde', neueRunde, 'on')); platz(); return;
  }
  it = Q.items[Q.i];
  karte('Frage ' + (Q.i + 1) + ' von ' + Q.items.length + ' · ' + it.k, it.q);
  L = $('sLead'); A = $('sAfter');
  document.body.classList.toggle('ueben', !!it.find); document.body.classList.toggle('frage', !it.find);
  var fertig = it.find ? !!Q.res : Q.ans >= 0, ok, fb;
  if (it.find) {
    if (!fertig) {
      L.appendChild(rich(el('p'), 'Dreh und zoome das Skelett, bis du einen passenden Knochen siehst, und **tippe ihn an**.'));
      A.appendChild(knopf('Überspringen', function () { Q.res = { ok: false, skip: true }; S.type = it.find; nachziehen(); frageZeigen(); }));
    } else {
      var t = TI[it.find], r = Q.res; ok = r.ok; fb = el('p');
      if (r.skip) rich(fb, 'Übersprungen. Beispiele für ' + t.n + ': ' + t.bsp);
      else if (ok) { fb.appendChild(el('span', 'ok', 'Richtig! ')); rich(fb, '**' + r.o.name + '** – Knochenart: ' + (r.o.id === 'schaedel' ? 'platter und lufthaltiger Knochen' : t.n) + '.'); }
      else { fb.appendChild(el('span', 'no', 'Nicht ganz. ')); rich(fb, '**' + r.o.name + '**: ' + (r.o.t ? TI[r.o.t].n : 'Knorpel, kein Knochen') + '. Beispiele für ' + t.n + ': ' + t.bsp); }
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
    if (it.bone !== undefined) A.appendChild(knopf('Im Skelett zeigen', function () { S.sel = it.bone; nachziehen(); zuKnochen([OB[it.bone]], { minR: 6 }); }));
    A.appendChild(knopf(Q.i + 1 < Q.items.length ? 'Weiter →' : 'Auswertung →', function () { Q.i++; Q.ans = -1; Q.res = null; frageZeigen(true); }, 'on'));
  }
  A.classList.add('knoepfe');
  platz();
}

/* =====================================================================
   4. Kamera: Ausschnitte, Ansichten, freier Bildbereich
   ===================================================================== */
/* ext = Breite und Höhe (cm), die im freien Bereich ganz sichtbar sein sollen; halb = halbe Breite, die die Beschriftungsspalten freilassen */
var AUSSCHNITTE = [
  { theta: UEBERSICHT.theta, phi: UEBERSICHT.phi, target: V(UEBERSICHT.ziel[0], UEBERSICHT.ziel[1], UEBERSICHT.ziel[2]), ext: UEBERSICHT.ext, halb: UEBERSICHT.halb },
  { theta: 0.5, phi: 1.48, target: V(0, 162.5, 0), ext: [22, 25], halb: 11 },
  { theta: 0.35, phi: 1.5, target: V(0, 130, 0.5), ext: [38, 40], halb: 19 },
  { theta: 0.3, phi: 1.4, target: V(0, 95, 0), ext: [32, 28], halb: 16 },
  { theta: 0.1, phi: 1.5, target: V(23.6, 75.5, 1), ext: [13, 24], halb: 6.5 },
  { theta: 0.75, phi: 0.95, target: V(10.2, 3.5, 6), ext: [24, 18], halb: 11 }
];
var view = { theta: UEBERSICHT.theta, phi: UEBERSICHT.phi, dist: 300, target: AUSSCHNITTE[0].target.clone() };
var kamAlt = { near: camera.near, far: camera.far };
camera.near = 2; camera.far = 3000;   /* Handy mit offener Karte: Abstand bis ca. 1500 cm */
var orbit = Kern.orbit(canvas, view, { minDist: 12, maxDist: 1600 });
var festerFlug = false;   /* laufende Fahrt führt zu einem festen Ausschnitt */
var flugZiel = null, aktiv = 0, fitDist = 0, versatz = null, vZiel = [0, 0];   /* versatz: Verschiebung des Bildes (Pixel), läuft weich zu vZiel */
function kartenRand(w) {
  var k = $('scard').classList.contains('show') ? $('scard') : $('info').classList.contains('show') ? $('info') : null;
  if (!k) return 0;
  var r = k.getBoundingClientRect(); return w < 1000 ? r.top : r.right;
}
function bereich(w, h) { var tr = $('tools').getBoundingClientRect(); return bereichFuer(w, h, tr.top, tr.bottom, kartenRand(w)); }
function distFuer(ext, w, h) { return abstandFuer(ext, bereich(w, h), camera.fov, h); }
function fern() { return Math.abs(view.dist - fitDist) < 1; }
function flug(theta, phi, dist, target, ms) {
  var dth = theta - view.theta; dth -= Math.round(dth / (2 * PI)) * 2 * PI;   /* kürzester Weg beim Drehen */
  festerFlug = false; flugZiel = { dist: dist, target: target };
  orbit.anim = Kern.fahrt(view, { theta: view.theta + dth, phi: phi, dist: dist, target: target }, ms || 800);
  lv++;
}
function camKnoepfe(i) { aktiv = i; for (var k = 0; k < AUSSCHNITTE.length; k++) $('cam' + k).classList.toggle('on', k === i); }
function gehe(i) {
  var a = AUSSCHNITTE[i]; if (!a) return;
  camKnoepfe(i); setSpin(false);
  fitDist = distFuer(a.ext, window.innerWidth, window.innerHeight);
  flug(a.theta, a.phi, fitDist, a.target); festerFlug = true;
}
AUSSCHNITTE.forEach(function (a, i) {
  $('cam' + i).onclick = function () {
    if (S.iso) { S.iso = false; nachziehen(); if (S.sel >= 0) knochenKarte(); }
    gehe(i);
  };
});
/* Kamera auf eine Liste von Knochen (Regeln der Datei); aktiv = -1: kein fester Ausschnitt */
function zuKnochen(liste, opt) {
  var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], o = opt || {};
  liste.forEach(function (b) { for (var i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], b.lo[i]); hi[i] = Math.max(hi[i], b.hi[i]); } });
  var c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r = Math.sqrt(Math.pow(hi[0] - lo[0], 2) + Math.pow(hi[1] - lo[1], 2) + Math.pow(hi[2] - lo[2], 2)) / 2;
  r = Math.max(r * 1.1, o.minR || 7);
  camKnoepfe(-1); setSpin(false); fitDist = 0;
  var az = o.az !== undefined ? o.az : Math.abs(c[0]) < 3 ? 0 : c[0] > 0 ? 25 : -25;
  flug(az * DEG, 80 * DEG, Math.max(14, Math.min(1600, distFuer([r * 1.6, r * 2], window.innerWidth, window.innerHeight))), V(c[0], c[1], c[2]), 1000);
}
document.querySelectorAll('#tools [data-view]').forEach(function (b) {
  b.onclick = function () {
    var a = { vorn: [0, 86], seite: [90, 86], hinten: [180, 86], oben: [0, 10] }[b.dataset.view]; setSpin(false);
    var z = orbit.anim && flugZiel ? flugZiel : view;   /* Fahrt läuft noch: ihr Ziel behalten, nicht den Zwischenstand */
    flug(a[0] * DEG, a[1] * DEG, Math.max(z.dist, 40), z.target.clone(), 900);
  };
});
/* freier Bereich hat sich geändert (Karte auf oder zu): Bild verschieben und, wenn ein fester Ausschnitt ruht, den Abstand anpassen */
function platz() {
  wzMessen();   /* bei Wissensfragen ist die Werkzeugleiste auf dem Handy ausgeblendet */
  var w = window.innerWidth, h = window.innerHeight, r = bereich(w, h), a = AUSSCHNITTE[aktiv], imFlug = orbit.anim && festerFlug;
  vZiel = [w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2];
  if (a && imFlug) { fitDist = distFuer(a.ext, w, h); flug(a.theta, a.phi, fitDist, a.target, 600); festerFlug = true; }   /* Fahrt zum Ausschnitt läuft noch: neues Ziel */
  else if (a && fern()) {
    fitDist = distFuer(AUSSCHNITTE[aktiv].ext, w, h);
    if (Math.abs(view.dist - fitDist) > 0.01) { flug(view.theta, view.phi, fitDist, view.target.clone(), 400); festerFlug = true; }
  }
  lv++;
}
function versatzSetzen(w, h) { camera.setViewOffset(w, h, versatz[0], versatz[1], w, h); camera.updateProjectionMatrix(); }
function groesse(w, h) {
  if (fz) { Kern.linienFlaeche($('leaders'), w, h); railHoehe(w); wzMessen(); return; }   /* während der Kamerafahrt; danach neu gerechnet (rueckEnde) */
  var r = bereich(w, h);
  vZiel = [w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2]; versatz = vZiel.slice(); versatzSetzen(w, h);
  if (aktiv >= 0) {
    var d = distFuer(AUSSCHNITTE[aktiv].ext, w, h);
    if (!fitDist || (!orbit.anim && fern())) view.dist = d;
    fitDist = d;
  }
  Kern.linienFlaeche($('leaders'), w, h);
  railHoehe(w); wzMessen(); lv++;
}
/* Desktop: die Leiste endet über der Legende */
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
wzMessen();
if (window.ResizeObserver) { wzBeob = new ResizeObserver(wzMessen); wzBeob.observe($('tools')); }

/* =====================================================================
   4b. Kamerafahrt zum Knochenaufbau (#skelett/knochen) und zurück, wie Lunge <-> Alveole: Das übrige Skelett blendet aus, am Musterknochen erscheint das Schnittmodell
   (organ.netze aus knochen.js) in passender Größe; die Kamera landet genau in dessen Startansicht, dann wechselt die Adresse. Beim Zurückkommen (umg.von === 'knochen')
   steht das zuletzt gezeigte Schnittmodell im Bild, nach 450 ms fährt die Kamera zum ganzen Skelett.
   ===================================================================== */
/* Schnittmodell -> Musterknochen k, Lage p (cm) und Maßstab s (cm je Einheit des Schnittmodells) */
var MUSTER = {
  roehre: { k: 'oberschenkel_l', p: [12.6, 87.4, 1], s: 0.93 }, osteon: { k: 'oberschenkel_l', p: [12.6, 82, 2.2], s: 0.1 }, platt: { k: 'schaedel', p: [0, 172.8, -1], s: 0.7 },
  kurz: { k: 'handwurzel_kopfbein_l', p: [21.8, 82.3, 0.1], s: 0.38 }, unregel: { k: 'wirbel_L3', p: [0, 110, -0.55], s: 0.61 }, sesam: { k: 'kniescheibe_l', p: [10.2, 52.25, 3.9], s: 0.95 },
  luft: { k: 'schaedel', p: [2.7, 161.6, 7.6], s: 0.5 }
};
var fz = null;                                     /* laufende Fahrt */
var aufbauP = null, aufbauStand = 0, aufbauWartet = false;   /* Schnittmodelle im Hintergrund laden; Stand: 0 = lädt, 1 = da, -1 = nicht geladen */
function sstep(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function aufbauLaden() {
  aufbauP = Kern.organLaden('knochen', { ohneCss: true }).then(function (o) { return o.laden(); }).then(function () { aufbauStand = 1; }, function (e) { console.warn(e && e.message || e); aufbauStand = -1; });
  return aufbauP;
}
/* Startansicht des Schnittmodells, umgerechnet in Skelett-Koordinaten */
function aufbauZiel(sid) {
  var u = MUSTER[sid], st = Kern.Organe.knochen.start(window.innerWidth, window.innerHeight, sid);
  return { theta: st.theta, phi: st.phi, dist: u.s * st.dist, target: V(u.p[0] + u.s * st.target[0], u.p[1] + u.s * st.target[1], u.p[2] + u.s * st.target[2]), versatz: st.versatz };
}
/* Schnittmodell einsetzen, alles andere zum Ausblenden vorbereiten (Hin- und Rückfahrt) */
function fahrtAnlegen(sid) {
  var u = MUSTER[sid], N = Kern.Organe.knochen.netze(sid, envTex), ui = Array.prototype.slice.call(umg.bereich.children), f = { sid: sid, gruppe: N.gruppe, neu: [], alt: [], ui: ui };
  N.gruppe.position.set(u.p[0], u.p[1], u.p[2]); N.gruppe.scale.setScalar(u.s); scene.add(N.gruppe);
  N.teile.forEach(function (t) { if (t.mesh) { t.mesh.material.transparent = true; t.mesh.renderOrder = 2; f.neu.push(t.mesh.material); } });
  OB.forEach(function (o) {
    if (!o.mesh.visible) return;
    var m = o.mesh.material; m.transparent = true; m.needsUpdate = true; f.alt.push({ o: o, m: m, muster: o.id === u.k });
  });
  ui.concat([canvas]).forEach(function (e) { e.style.pointerEvents = 'none'; });
  labelBox.style.display = leaderSvg.style.display = 'none';
  return f;
}
/* Bild der Fahrt: u = 0 Skelett, 1 Schnittmodell */
function fahrtStand(f, u) {
  var a = 1 - sstep(0.3, 0.68, u), b = 1 - sstep(0.66, 0.92, u), c = sstep(0.66, 0.92, u), voll = c > 0.999;   /* übriges Skelett, Musterknochen, Schnittmodell */
  f.alt.forEach(function (x) { var d = x.muster ? b : a; x.m.opacity = d; x.m.depthWrite = !x.muster || d === 1; x.o.mesh.visible = d > 0.002; });   /* der verblassende Musterknochen verdeckt das Schnittmodell nicht */
  f.neu.forEach(function (m) { m.opacity = c; if (m.transparent === voll) { m.transparent = !voll; m.needsUpdate = true; } });
  f.gruppe.visible = c > 0.002;
  f.ui.forEach(function (e) { e.style.opacity = String(1 - u); });
}
function fahrtBild(now) {   /* je Bild; true, sobald das Endbild der Hinfahrt gezeichnet ist */
  var w = window.innerWidth, h = window.innerHeight;
  if (!fz.a && now >= fz.warte) {   /* Rückfahrt beginnt */
    var a0 = AUSSCHNITTE[0], dth = a0.theta - view.theta; dth -= Math.round(dth / (2 * PI)) * 2 * PI;
    orbit.anim = fz.a = Kern.fahrt(view, { theta: view.theta + dth, phi: a0.phi, dist: distFuer(a0.ext, w, h), target: a0.target.clone() }, 1200);
  }
  var t = fz.a ? Math.min(1, Math.max(0, (now - fz.a.t0) / fz.a.d)) : 0, s = t * t * (3 - 2 * t);
  if (!fz.hin && t >= 1) { rueckEnde(); return false; }
  if (fz.a) {   /* Abstand gleichmäßig in Vielfachen statt in Zentimetern, der Blickpunkt folgt so, dass der Musterknochen im Bild bleibt (kleine Knochen wären sonst lange winzig) */
    var F = fz.hin ? fz.a.f : fz.a.t, N = fz.hin ? fz.a.t : fz.a.f, un = fz.hin ? s : 1 - s;
    view.dist = Math.exp(Math.log(F.dist) * (1 - un) + Math.log(N.dist) * un); view.target.lerpVectors(N.target, F.target, view.dist / F.dist * (1 - un));
  }
  camera.near = Math.max(0.02, Math.min(2, view.dist * 0.05));   /* das Osteon steht nur wenige Zentimeter vor der Kamera */
  versatz = [fz.von[0] + (fz.nach[0] - fz.von[0]) * s, fz.von[1] + (fz.nach[1] - fz.von[1]) * s]; versatzSetzen(w, h);
  fahrtStand(fz, fz.hin ? s : 1 - s);
  var fertig = fz.fertig; if (fz.hin && t >= 1) fz.fertig = true;
  return !!fertig;
}
function mitte(w, h) { var r = bereich(w, h); return [w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2]; }
function aufbauOeffnen(sid) {
  if (fz || abgebaut || aufbauWartet || !App.ready) return;
  if (!aufbauStand) { aufbauWartet = true; $('bAufbau').classList.add('on'); aufbauP.then(function () { aufbauWartet = false; if (!abgebaut) { $('bAufbau').classList.remove('on'); aufbauOeffnen(sid); } }); return; }
  if (Kern.Organe.knochen) Kern.Organe.knochen.wahl = sid;
  if (aufbauStand < 0) { location.hash = Kern.organAdresse('knochen'); return; }   /* ohne Modelldaten keine Fahrt: die Ansicht meldet den Fehler selbst */
  if (quiz) quizEnde();
  setSpin(false);
  var ziel = aufbauZiel(sid), f = fahrtAnlegen(sid), dth = ziel.theta - view.theta; dth -= Math.round(dth / (2 * PI)) * 2 * PI;
  f.hin = true; f.von = versatz.slice(); f.nach = ziel.versatz;
  orbit.anim = f.a = Kern.fahrt(view, { theta: view.theta + dth, phi: ziel.phi, dist: ziel.dist, target: ziel.target }, 1400);
  fz = f;
}
/* Knopf der Werkzeugleiste: Schnittmodell zur gewählten Knochenart oder zum gewählten Knochen, sonst der Röhrenknochen */
$('bAufbau').onclick = function () {
  var o = S.sel >= 0 ? OB[S.sel] : null;
  aufbauOeffnen(S.type ? TI[S.type].lupe : o && o.id === 'schaedel' ? 'platt' : o && o.t ? TI[o.t].lupe : 'roehre');
};
function rueckkehr() {
  var sid = Kern.Organe.knochen.wahl, ziel = aufbauZiel(sid), f = fahrtAnlegen(sid);
  view.theta = ziel.theta; view.phi = ziel.phi; view.dist = ziel.dist; view.target.copy(ziel.target); orbit.anim = null;
  f.hin = false; f.a = null; f.warte = performance.now() + 450; f.von = ziel.versatz; f.nach = mitte(window.innerWidth, window.innerHeight);
  fz = f;
}
function rueckEnde() {   /* Zustand wie nach einem normalen Aufbau */
  var f = fz, a0 = AUSSCHNITTE[0]; fz = null;
  scene.remove(f.gruppe); Kern.entsorgen(f.gruppe, envTex);
  f.alt.forEach(function (x) { x.m.opacity = 1; x.m.transparent = false; x.m.depthWrite = true; x.m.needsUpdate = true; x.o.mesh.visible = true; });
  f.ui.forEach(function (e) { e.style.opacity = ''; });
  f.ui.concat([canvas]).forEach(function (e) { e.style.pointerEvents = ''; });
  labelBox.style.display = leaderSvg.style.display = showLabels ? '' : 'none';
  camera.near = 2; view.theta = a0.theta; view.phi = a0.phi; view.target.copy(a0.target); orbit.anim = null; fitDist = 0;
  groesse(window.innerWidth, window.innerHeight);
}

/* =====================================================================
   5. Leiste (Reiter), Antippen
   ===================================================================== */
(function leiste() {
  var tabs = el('div', 'tabs'), panes = [el('div'), el('div'), el('div'), el('div')], g, z;
  ['Knochen', 'Knochenarten', 'Hilfe', 'Üben'].forEach(function (name, k) {
    var b = el('button', 'tab' + (k ? '' : ' on'), name); b.dataset.tab = k;
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(tabs.children, function (x) { x.classList.toggle('on', x === b); });
      panes.forEach(function (p, i) { p.style.display = i === k ? '' : 'none'; });
      $('rail').scrollTop = 0;
    });
    tabs.appendChild(b);
  });
  $('rail').appendChild(tabs);
  panes.forEach(function (p, k) { if (k) p.style.display = 'none'; $('rail').appendChild(p); });
  /* Knochen: Regionen, darunter die Knochen der gewählten Region */
  panes[0].appendChild(el('p', 'dis-intro', 'Tippe einen Knochen an'));
  panes[0].appendChild(el('h2', 'dis-h', 'Körperregion ansehen'));
  g = el('div', 'rgrid');
  REGIONS.forEach(function (r) { rBtn[r[0]] = knopf(r[1], function () { setRegion(r[0]); }); g.appendChild(rBtn[r[0]]); });
  panes[0].appendChild(g); z = el('div'); z.id = 'rListe'; panes[0].appendChild(z);
  /* Knochenarten */
  panes[1].appendChild(el('p', 'dis-intro', 'Wähle eine Knochenart: Alle Knochen dieser Art leuchten im Skelett auf.'));
  TYPES.forEach(function (t) {
    var b = el('button', 'tb'); b.style.borderLeftColor = t.c; b.appendChild(el('b', '', t.n)); b.appendChild(el('small', '', t.short));
    b.addEventListener('click', function () { setType(S.type === t.id && !quiz ? null : t.id); }); tBtn[t.id] = b; panes[1].appendChild(b);
  });
  g = el('div', 'pane-btn'); z = knopf('Alle Knochenarten einfärben', function () { setAll(!S.all); }); z.id = 'bAll'; g.appendChild(z);
  g.appendChild(knopf('Auswahl aufheben', function () { setType(null); })); panes[1].appendChild(g);
  /* Hilfe */
  panes[2].appendChild(el('p', 'dis-intro', 'Kurz erklärt – tippe eine Karte an, sie erscheint unten.'));
  HILFE.forEach(function (c) {
    var d = el('div', 'dis'), s = el('span'); d.tabIndex = 0; d.dataset.card = c[0]; s.appendChild(el('b', '', c[1])); d.appendChild(s);
    d.addEventListener('click', function () { openHelp(c[0]); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter') openHelp(c[0]); });
    panes[2].appendChild(d);
  });
  /* Üben */
  panes[3].appendChild(el('p', 'dis-intro', 'Bei manchen Aufgaben tippst du den passenden Knochen direkt im Skelett an.'));
  g = el('div', 'pane-btn'); z = knopf('Neue Runde', function () { if (quiz) quizEnde(); else neueRunde(); }); z.id = 'bQuiz'; g.appendChild(z); panes[3].appendChild(g);
})();

var ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function trefferAn(cx, cy) {
  var r = canvas.getBoundingClientRect();
  ndc.x = ((cx - r.left) / r.width) * 2 - 1; ndc.y = -((cy - r.top) / r.height) * 2 + 1;
  ray.setFromCamera(ndc, camera);
  var hits = ray.intersectObjects(root.children.filter(function (o) { return o.visible; }), false);
  return hits.length ? hits[0].object.userData.k : -1;
}
function getippt(k) {
  if (quiz) { var it = quiz.items[quiz.i]; if (it && it.find && !quiz.res && k >= 0) quizPick(OB[k]); return; }
  selectBone(k, k >= 0);
}
function canvasKlick(e) { if (!orbit.dragged && App.ready) getippt(trefferAn(e.clientX, e.clientY)); }
function halt() { if (spin) setSpin(false); }
canvas.addEventListener('click', canvasKlick);
canvas.addEventListener('pointerdown', halt);

/* =====================================================================
   6. Beschriftung mit Führungslinien in zwei Spalten. Ausgewählter Knochen und Beispiele der Knochenart wie in der Datei; sonst im Ganzbild die Regionen,
   in den Ausschnitten die wichtigsten Knochen
   ===================================================================== */
var LAB_REGION = [['Schädel', 'schaedel'], ['Wirbelsaeule', 'wirbel_L3'], ['Brustkorb', 'rippe_6_r'], ['Schultergürtel', 'schluesselbein_l'], ['Arm', 'oberarm_r'], ['Hand', 'mittelhand_3_l'], ['Becken', 'hueftbein_r'], ['Bein', 'oberschenkel_l'], ['Fuß', 'mittelfuss_3_r']];
var LISTEN = [null,
  ['schaedel', 'unterkiefer', 'zungenbein'],
  ['brustbein', 'rippe_1_r', 'rippe_5_r', 'rippenknorpel_6_l', 'schluesselbein_l', 'schulterblatt_l', 'wirbel_T12', 'rippe_11_r'],
  ['hueftbein_r', 'kreuzbein', 'steissbein', 'wirbel_L5', 'schambeinfuge'],
  ['speiche_l', 'elle_l', 'handwurzel_kahnbein_l', 'handwurzel_mondbein_l', 'handwurzel_kopfbein_l', 'handwurzel_erbsenbein_l', 'mittelhand_1_l', 'mittelhand_3_l', 'finger_2_0_l', 'finger_5_0_l'],
  ['fusswurzel_sprungbein_l', 'fusswurzel_fersenbein_l', 'fusswurzel_wuerfelbein_l', 'fusswurzel_kahnbein_fuss_l', 'mittelfuss_1_l', 'mittelfuss_5_l', 'zehe_1_0_l']
];
var labelBox = $('labels'), leaderSvg = $('leaders'), LAB = [], pv = new THREE.Vector3(), lastKey = '';
function labelListe() {   /* -> [{ de, lat, p, sel }] */
  var L = [], vonO = function (o, sel) { return { de: o.nt.de, lat: o.nt.lat, p: anker(o), sel: sel }; };
  if (S.sel >= 0) L.push(vonO(OB[S.sel], true));
  if (S.iso || (quiz && !S.type)) return S.iso || quiz.res || quiz.ans >= 0 ? L : [];   /* beim Üben verrät die Beschriftung nichts */
  if (S.type && !S.all) {
    if (S.type === 'luft') ANCH_LUFT.forEach(function (a) { L.push({ de: a.t, lat: '', p: Kern.Formen.skelett.punkt(a.p) }); });
    TI[S.type].ex.forEach(function (id) { var o = OI[id]; if (o.k !== S.sel) L.push(id === 'schaedel' ? { de: 'Schädeldach', lat: '', p: Kern.Formen.skelett.punkt([0, 1, 174]) } : vonO(o)); });
    return L;
  }
  if (S.sel >= 0 || S.region) return L;
  if (aktiv > 0) LISTEN[aktiv].forEach(function (id) { L.push(vonO(OI[id])); });
  else if (aktiv === 0) LAB_REGION.forEach(function (r) { L.push({ de: REGIONS.filter(function (x) { return x[0] === r[0]; })[0][1], lat: '', p: anker(OI[r[1]]) }); });
  return L;
}
/* Ankerpunkt: Knoten, der der Mitte des Knochens am nächsten liegt (die Mitte selbst liegt bei Rippen oder Hüftbein daneben) */
function anker(o) {
  if (o.ank) return o.ank;
  var a = o.mesh.geometry.attributes.position.array, b = 0, d0 = 1e9, i, d;
  for (i = 0; i < a.length; i += 3) { d = Math.pow(a[i] - o.c[0], 2) + Math.pow(a[i + 1] - o.c[1], 2) + Math.pow(a[i + 2] - o.c[2], 2) - 0.02 * a[i + 2]; if (d < d0) { d0 = d; b = i; } }
  return (o.ank = [a[b], a[b + 1], a[b + 2]]);
}
function schneiden(ax, ay, bx, by, cx, cy, dx, dy) {
  var o = function (px, py, qx, qy, rx, ry) { return (qx - px) * (ry - py) - (qy - py) * (rx - px); };
  return o(ax, ay, bx, by, cx, cy) * o(ax, ay, bx, by, dx, dy) < 0 && o(cx, cy, dx, dy, ax, ay) * o(cx, cy, dx, dy, bx, by) < 0;
}
function zurueckKnopf() {
  var z = $('atlasZurueck'), r = z && z.getBoundingClientRect(); return r && r.height ? [r.top - 10, r.bottom + 12] : null;
}
function layoutLabels(w, h) {
  var key = [view.theta.toFixed(4), view.phi.toFixed(4), view.dist.toFixed(2), view.target.x.toFixed(2), view.target.y.toFixed(2), view.target.z.toFixed(2), versatz[0].toFixed(1), versatz[1].toFixed(1), w, h, lv, aktiv].join('|');
  if (key === lastKey) return; lastKey = key;
  var narrow = w < 1000, r = bereich(w, h), cx = (r.x0 + r.x1) / 2, pxcm = h / (2 * view.dist * Math.tan(camera.fov * PI / 360)), halb = (aktiv >= 0 ? AUSSCHNITTE[aktiv].halb : 1e3) * pxcm;
  var colL = Math.min(cx - 20, Math.max(r.x0 + r.labW + 4, cx - halb - 12)), colR = Math.max(cx + 20, Math.min(r.x1 - r.labW - 4, cx + halb + 12));
  var items = [], gap = narrow ? 27 : 36, bot = narrow ? r.y1 - 6 : h - 40;
  if (showLabels) labelListe().forEach(function (e) {
    pv.set(e.p[0], e.p[1], e.p[2]).project(camera);
    var sx = (pv.x * 0.5 + 0.5) * w, sy = (-pv.y * 0.5 + 0.5) * h;
    if (pv.z > 1 || sx < r.x0 || sx > r.x1 || sy < r.y0 - 10 || sy > r.y1 + 20) return;
    items.push({ e: e, sx: sx, sy: sy, side: sx < cx ? 'l' : 'r' });
  });
  ['l', 'r'].forEach(function (side) {
    var g = items.filter(function (it) { return it.side === side; }).sort(function (p, q) { return p.sy - q.sy; }), top = r.y0 + 14, ex = side === 'l' ? colL + 23 : colR - 23;
    var gp = g.length > 1 ? Math.min(gap, (bot - top) / (g.length - 1)) : gap, y = top;
    var sperre = narrow && side === 'r' ? zurueckKnopf() : null;   /* Handy: der Zurück-Knopf liegt in der rechten Spalte */
    g.forEach(function (it) { it.ly = Math.max(y, Math.min(bot, it.sy)); if (sperre && it.ly > sperre[0] && it.ly < sperre[1]) it.ly = sperre[1]; y = it.ly + gp; });
    var over = y - gp - bot;
    if (over > 0) { g.forEach(function (it) { it.ly -= over; }); y = top; g.forEach(function (it) { it.ly = Math.max(it.ly, y); y = it.ly + gp; }); }
    for (var rd = 0, t = true; t && rd < 60; rd++) {   /* kreuzen sich zwei Linien, tauschen ihre Namen die Plätze */
      t = false;
      for (var m = 0; m < g.length; m++) for (var n = m + 1; n < g.length; n++) if (schneiden(g[m].sx, g[m].sy, ex, g[m].ly, g[n].sx, g[n].sy, ex, g[n].ly)) { var q = g[m].ly; g[m].ly = g[n].ly; g[n].ly = q; t = true; }
    }
  });
  while (LAB.length < items.length) { var b0 = Kern.beschriftung(labelBox, leaderSvg, '', ' '); b0.nm = b0.el.querySelector('b'); b0.lt = b0.el.querySelector('i'); LAB.push(b0); }
  LAB.forEach(function (b, i) {
    var it = items[i], an = it ? '' : 'none'; b.el.style.display = an; b.ln.style.display = an; b.dot.style.display = an;
    if (!it) return;
    var li = it.side === 'l', lx = li ? colL : colR, ex = li ? lx + 7 : lx - 7;
    b.nm.textContent = it.e.de; b.lt.textContent = it.e.lat;
    b.el.className = 'lbl ' + it.side + (it.e.sel ? ' sel' : '');
    b.el.style.left = lx + 'px'; b.el.style.top = it.ly + 'px'; b.el.style.transform = li ? 'translate(-100%,-50%)' : 'translateY(-50%)';
    b.ln.setAttribute('points', it.sx + ',' + it.sy + ' ' + (ex + (li ? 16 : -16)) + ',' + it.ly + ' ' + ex + ',' + it.ly);
    if (narrow) {   /* lange Namen (Mittelhandknochen) nicht über den Bildrand */
      var bw = b.el.offsetWidth, ue = li ? 4 - (lx - bw) : lx + bw - (w - 4);
      if (ue > 0) b.el.style.left = (li ? lx + ue : lx - ue) + 'px';
    }
    b.dot.setAttribute('cx', it.sx); b.dot.setAttribute('cy', it.sy);
  });
}

/* =====================================================================
   7. Renderschleife, Aufbau, Abbau
   ===================================================================== */
var t0 = performance.now(), last = t0;
var App = window.SkelettApp = { ready: false, aufbauMs: 0, dreiecke: tris, gehe: gehe, ansicht: ansicht, treffer: trefferAn,
  waehle: function (id, flug) { selectBone(id ? OI[id].k : -1, !!flug); }, art: setType, region: setRegion, aufbau: aufbauOeffnen, aufbauStand: function () { return aufbauStand; }, faehrt: function () { return !!fz; },
  tippe: function (id) { getippt(OI[id].k); },
  bildpunkt: function (id) { var p = anker(OI[id]), q = V(p[0], p[1], p[2]).project(camera); return [(q.x * 0.5 + 0.5) * window.innerWidth, (-q.y * 0.5 + 0.5) * window.innerHeight]; },
  teile: function () { return OB.map(function (o) { return { id: o.id, name: o.name, art: o.t, text: boneTxt(o.id) }; }); },
  quiz: function () { return quiz && { i: quiz.i, n: quiz.items.length, punkte: quiz.score, frage: quiz.items[quiz.i] || null, ans: quiz.ans, res: quiz.res && { ok: quiz.res.ok } }; } };
function loop(now) {
  var dt = Math.min(0.05, (now - last) / 1000), w = window.innerWidth, h = window.innerHeight; last = now;
  if (orbit.anim) orbit.anim = Kern.fahrtSchritt(view, orbit.anim, now);
  if (fz) {   /* Kamerafahrt zum Knochenaufbau oder zurück */
    var fertig = fahrtBild(now); Kern.kamera(camera, view); renderer.render(scene, camera);
    if (fertig && fz && !fz.gesetzt) { fz.gesetzt = true; location.hash = Kern.organAdresse('knochen'); }   /* Endbild ist gezeichnet */
    return;
  }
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
  abgebaut = true; fz = null; canvas.style.pointerEvents = '';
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
  delete window.SkelettApp;
};
legende();
return bauen().then(function () {
  if (abgebaut) return;
  nachziehen(); aufbauLaden();   /* die Schnittmodelle laden im Hintergrund; die Rückkehr wartet darauf (dann liegen sie schon im Speicher) */
  return umg.von === 'knochen' ? aufbauP : null;
}).then(function () {
  if (abgebaut) return;
  if (umg.von === 'knochen' && aufbauStand > 0) rueckkehr();
  App.aufbauMs = Math.round(performance.now() - t0); App.ready = true;
}).catch(function (e) { if (abgebaut) return; console.error(e); $('bootSt').textContent = 'Fehler beim Aufbau: ' + e.message; });
}
Kern.organ('skelett', organ);
})();
