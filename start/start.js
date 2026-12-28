/* ==========================================================================
   Startbildschirm "Löwenstein Education" (Version 3.10)
   Klassisches Skript (kein Modul), wird vor allen anderen geladen. Ein
   Hologramm-Löwe springt auf einen Stein, der zum Gehirn wird, dann schreibt
   sich der Name. Eigenes WebGL2 ohne three.js; die Modelldaten kommen aus
   start/start-daten.js (erst hier nachgeladen).
   Zusammenspiel mit core/atlas.js: Kern.Start.dann(fn) ruft fn auf, sobald
   der Name geschrieben ist (oder uebersprungen wurde). Erst dann baut die
   App das Organ auf, damit der Film nicht ruckelt. Kern.Start.bereit()
   meldet das fertige Organ. Der Startbildschirm geht zu, wenn der Film zu
   Ende und das Organ fertig ist, spaetestens WARTEN Sekunden nach dem Film;
   danach zeigt die App ihre eigene Ladeanzeige.
   Kein Startbildschirm: beim Neuladen, bei Vor/Zurueck des Browsers und in
   automatischen Pruefungen (navigator.webdriver), Kern.Start fehlt dann.
   Es wird nichts gespeichert.
   ========================================================================== */
(function () {
'use strict';
var KERN = window.Kern = window.Kern || {};

function noetig() {
  if (navigator.webdriver) return false;
  try {
    var n = performance.getEntriesByType('navigation')[0];
    if (n && (n.type === 'reload' || n.type === 'back_forward')) return false;
  } catch (e) { /* aeltere Browser: zeigen */ }
  return true;
}
if (!noetig()) return;

var LAENGE = 11.3, T_SCHR = 2.0;   /* Dauer des Films und Schreibzeit des Namens in Sekunden */
var T_APP = 7.6;                   /* ab hier darf die App im Hintergrund aufbauen (Name fertig geschrieben) */
var WARTEN = 5;                    /* so lange haelt das Schlussbild hoechstens, wenn das Organ noch nicht fertig ist */

/* ---------- Markup ---------- */
/* Schriftzug: selbst gezeichnete Zuege in Schreibreihenfolge [Pfad, 1 = Punkt] */
var ZUEGE = [
  ['M73.8 -108.0C77.6 -114.7 84.4 -121.5 85.2 -128.0C85.8 -133.5 84.0 -142.3 80.7 -144.0C77.4 -145.6 69.8 -142.1 65.4 -138.0C59.1 -132.2 55.4 -119.0 50.8 -108.0C45.4 -95.3 40.9 -79.8 35.5 -66.0C30.2 -52.4 25.3 -37.0 18.7 -26.0C13.4 -17.1 6.7 -5.6 0.9 -4.0C-2.9 -3.0 -9.6 -5.7 -10.2 -8.0C-11.0 -10.5 -5.7 -17.5 -1.8 -19.0C2.6 -20.7 9.8 -18.2 15.5 -16.0C22.0 -13.5 28.2 -6.7 34.9 -4.0C41.1 -1.5 47.5 0.4 54.0 0.0C61.0 -0.4 68.4 -4.7 75.5 -7.0', 0],
  ['M125.3 -56.0C120.4 -56.3 115.2 -58.7 110.5 -57.0C104.7 -54.9 97.9 -47.3 94.0 -41.0C90.1 -34.7 86.8 -25.9 87.2 -19.0C87.6 -12.6 90.9 -2.9 95.2 -1.0C99.4 0.8 107.5 -3.3 112.5 -7.0C118.4 -11.3 124.0 -20.0 126.9 -27.0C129.6 -33.4 131.5 -41.7 130.3 -47.0C129.4 -51.1 124.5 -57.3 123.5 -57.0C122.6 -56.7 122.2 -48.5 124.1 -46.0C126.3 -43.2 132.7 -41.6 137.2 -42.0C142.3 -42.4 148.5 -46.8 153.0 -50.0C157.0 -52.9 159.8 -56.7 163.2 -60.0C160.0 -51.3 155.5 -42.7 153.5 -34.0C151.6 -25.7 148.6 -14.6 151.0 -9.0C152.7 -4.9 157.3 -1.1 161.2 -1.0C166.0 -0.8 172.6 -7.0 177.6 -12.0C183.7 -18.1 189.3 -27.8 193.9 -36.0C198.4 -43.8 201.4 -52.0 205.2 -60.0C202.0 -51.3 197.5 -42.7 195.5 -34.0C193.6 -25.7 190.6 -14.6 193.0 -9.0C194.7 -4.9 199.3 -1.1 203.2 -1.0C208.3 -0.9 215.9 -8.5 221.1 -14.0C226.7 -20.0 231.3 -28.5 234.9 -36.0C238.4 -43.1 240.2 -57.8 242.8 -58.0C244.6 -58.1 245.5 -49.9 248.3 -47.0C251.4 -43.8 256.3 -41.0 260.8 -40.0C265.5 -38.9 271.5 -39.3 276.0 -41.0C280.5 -42.7 286.8 -46.5 288.0 -50.0C289.0 -53.0 287.5 -58.8 285.2 -60.0C282.5 -61.4 275.2 -58.2 271.1 -55.0C266.1 -51.0 261.5 -42.9 258.9 -36.0C256.3 -29.0 254.0 -19.1 255.9 -13.0C257.4 -7.9 261.8 -2.1 266.2 -1.0C271.2 0.3 279.0 -4.0 284.8 -8.0C291.6 -12.7 297.6 -21.0 303.4 -29.0C309.9 -38.0 315.3 -49.7 321.2 -60.0C318.0 -50.0 314.8 -40.0 311.6 -30.0C308.4 -20.0 305.2 -10.0 302.0 0.0C306.1 -9.3 309.2 -19.5 314.2 -28.0C318.9 -36.1 324.9 -44.7 331.0 -50.0C336.0 -54.3 342.9 -59.8 347.0 -59.0C350.4 -58.3 353.9 -53.3 354.8 -49.0C356.0 -42.9 350.1 -32.5 348.5 -25.0C347.1 -18.6 343.7 -11.1 345.5 -7.0C347.0 -3.8 351.6 -1.0 355.2 -1.0C359.7 -1.1 365.4 -6.4 370.4 -11.0C376.9 -16.9 383.7 -26.4 389.7 -35.0C396.0 -44.0 401.3 -54.3 407.1 -64.0C406.8 -58.0 405.5 -51.9 406.1 -46.0C406.8 -39.9 411.1 -34.2 411.2 -28.0C411.2 -21.5 409.5 -12.9 405.8 -8.0C402.4 -3.5 395.5 0.8 390.8 1.0C386.7 1.1 383.0 -3.0 379.1 -5.0', 0],
  ['M390.8 1.0C397.8 -0.7 405.3 -0.5 411.9 -4.0C419.6 -8.1 426.6 -15.6 433.3 -24.0C441.6 -34.6 449.2 -50.0 456.1 -64.0C463.2 -78.6 468.8 -94.7 475.2 -110.0C468.8 -94.7 461.9 -78.9 456.1 -64.0C450.7 -50.3 443.1 -35.2 441.3 -24.0C440.0 -16.3 438.8 -7.2 441.9 -4.0C444.3 -1.4 450.2 -1.7 454.7 -3.0C460.7 -4.7 467.4 -12.2 473.7 -17.0C480.2 -21.9 487.0 -27.0 493.0 -32.0C498.7 -36.7 506.6 -40.8 509.1 -46.0C511.1 -50.0 512.0 -57.2 510.0 -59.0C508.0 -60.8 501.4 -59.3 497.5 -57.0C492.4 -53.9 486.8 -45.9 483.6 -39.0C480.2 -31.7 476.6 -20.7 478.1 -14.0C479.3 -8.6 483.8 -2.3 488.2 -1.0C493.1 0.4 501.0 -4.0 506.8 -8.0C513.6 -12.7 519.6 -21.0 525.4 -29.0C531.9 -38.0 537.3 -49.7 543.2 -60.0C539.8 -50.7 535.3 -41.1 533.0 -32.0C531.0 -23.8 527.5 -13.3 529.8 -8.0C531.3 -4.3 535.6 -1.1 539.2 -1.0C543.9 -0.9 550.4 -7.2 555.6 -12.0C561.9 -17.7 568.0 -26.2 573.5 -34.0C579.2 -42.1 584.0 -51.3 589.2 -60.0C586.0 -50.0 582.8 -40.0 579.6 -30.0C576.4 -20.0 573.2 -10.0 570.0 0.0C574.1 -9.3 577.2 -19.5 582.2 -28.0C586.9 -36.1 592.9 -44.7 599.0 -50.0C604.0 -54.3 610.9 -59.8 615.0 -59.0C618.4 -58.3 621.9 -53.3 622.8 -49.0C624.0 -42.9 618.1 -32.5 616.5 -25.0C615.1 -18.6 611.7 -11.1 613.5 -7.0C615.0 -3.8 619.4 -1.4 623.2 -1.0C628.3 -0.5 635.4 -4.6 641.8 -8.0C649.4 -12.1 657.6 -19.3 665.5 -25.0', 0],
  ['M440.1 -73.0C446.9 -74.0 453.6 -75.3 460.7 -76.0C468.2 -76.7 476.2 -76.7 483.9 -77.0', 0],
  ['M558.4 -88.0l.3 .3', 1],
  ['M112.9 -86.0l.3 .3', 1],
  ['M137.4 -88.0l.3 .3', 1]
];
var LAGEN = ['le-hofd', 'le-hofc', 'le-hofb', 'le-hofa', 'le-linie'];
var EDUCATION = 'M476.5 29.2 476.2 31.3H464.4V42H474.6V44.1H464.4V55.9H476.8V58H461.9V29.2ZM499.8 27.1V58H497.7L497.5 54.6Q495.2 58.5 490.9 58.5Q487 58.5 484.8 55.4Q482.6 52.4 482.6 47.1Q482.6 43.7 483.7 41.1Q484.7 38.5 486.6 37Q488.6 35.6 491.2 35.6Q495 35.6 497.4 38.6V26.8ZM497.4 52.4V40.9Q495.1 37.6 491.7 37.6Q488.7 37.6 486.9 40.1Q485.2 42.5 485.2 47.1Q485.2 51.6 486.8 54Q488.4 56.4 491.2 56.4Q493.3 56.4 494.8 55.4Q496.2 54.4 497.4 52.4ZM525.2 58H523.1L522.9 54.1Q520.3 58.5 515.8 58.5Q512.8 58.5 511.2 56.7Q509.5 55 509.5 51.7V36H512V51.5Q512 54.1 513 55.2Q514.1 56.4 516.3 56.4Q520.1 56.4 522.7 52V36H525.2ZM548.8 37.8 547.6 39.4Q546.5 38.5 545.3 38.1Q544.2 37.7 542.7 37.7Q539.6 37.7 537.8 40.1Q535.9 42.5 535.9 47.1Q535.9 51.7 537.7 54Q539.6 56.3 542.7 56.3Q544.1 56.3 545.3 55.9Q546.5 55.4 547.8 54.5L548.9 56.1Q546.2 58.5 542.6 58.5Q539.8 58.5 537.7 57.1Q535.6 55.8 534.5 53.2Q533.3 50.7 533.3 47.2Q533.3 43.7 534.5 41.1Q535.6 38.4 537.7 37Q539.8 35.6 542.6 35.6Q544.5 35.6 545.9 36.1Q547.4 36.6 548.8 37.8ZM571.3 56.7 570.7 58.5Q569.2 58.2 568.4 57.3Q567.6 56.5 567.3 54.8Q565.1 58.5 560.5 58.5Q557.3 58.5 555.5 56.7Q553.7 54.9 553.7 51.9Q553.7 48.5 556.1 46.7Q558.5 44.8 562.8 44.8H567V42.7Q567 40 565.8 38.8Q564.6 37.6 561.9 37.6Q559.4 37.6 555.9 38.9L555.3 37Q559 35.6 562.2 35.6Q569.4 35.6 569.4 42.5V53.1Q569.4 54.9 569.9 55.6Q570.3 56.4 571.3 56.7ZM567 52.6V46.6H563.2Q559.8 46.6 558 47.9Q556.3 49.2 556.3 51.8Q556.3 54.1 557.5 55.3Q558.7 56.5 560.9 56.5Q564.8 56.5 567 52.6ZM589.3 57.1Q587.2 58.5 584.7 58.5Q582.1 58.5 580.7 57Q579.3 55.5 579.3 52.7V38H575.6V36H579.3V30.8L581.7 30.5V36H587.4L587.1 38H581.7V52.5Q581.7 54.5 582.5 55.4Q583.3 56.4 584.9 56.4Q586.6 56.4 588.3 55.4ZM597 36V58H594.6V36ZM597.6 28.1Q597.6 28.9 597.1 29.4Q596.6 29.9 595.8 29.9Q595 29.9 594.5 29.4Q594 28.9 594 28.1Q594 27.4 594.5 26.9Q595 26.4 595.8 26.4Q596.6 26.4 597.1 26.9Q597.6 27.4 597.6 28.1ZM623.8 47Q623.8 52.3 621.3 55.4Q618.8 58.5 614.5 58.5Q610.1 58.5 607.6 55.4Q605.2 52.4 605.2 47Q605.2 43.6 606.3 40.9Q607.4 38.3 609.5 37Q611.6 35.6 614.5 35.6Q618.9 35.6 621.3 38.6Q623.8 41.6 623.8 47ZM607.8 47Q607.8 51.6 609.5 54Q611.3 56.4 614.5 56.4Q617.7 56.4 619.4 54Q621.2 51.6 621.2 47Q621.2 42.4 619.5 40Q617.7 37.6 614.5 37.6Q611.3 37.6 609.5 40Q607.8 42.4 607.8 47ZM647.8 42.3V58H645.3V42.6Q645.3 40 644.3 38.8Q643.2 37.5 641.2 37.5Q639.1 37.5 637.4 38.7Q635.8 39.9 634.4 42.1V58H631.9V36H634L634.3 39.8Q635.6 37.8 637.5 36.7Q639.3 35.6 641.6 35.6Q644.6 35.6 646.2 37.3Q647.8 39.1 647.8 42.3Z';
function svg(name, attr, in_) { var e = document.createElementNS('http://www.w3.org/2000/svg', name); for (var a in attr) e.setAttribute(a, attr[a]); in_.appendChild(e); return e; }

var huelle = document.createElement('div'), cv = document.createElement('canvas'), marke = document.createElement('div'), weiter = document.createElement('button');
huelle.id = 'le-intro'; cv.id = 'le-szene'; cv.setAttribute('aria-hidden', 'true'); marke.id = 'le-marke';
weiter.id = 'le-weiter'; weiter.type = 'button'; weiter.textContent = '\u00dcberspringen';
var bildSvg = svg('svg', { viewBox: '-16 -156 700 222', role: 'img', 'aria-label': 'L\u00f6wenstein Education' }, marke);
LAGEN.forEach(function (klasse) {
  var g = svg('g', { 'class': klasse }, bildSvg);
  ZUEGE.forEach(function (z) { svg('path', z[1] ? { d: z[0], 'class': 'le-punkt' } : { d: z[0] }, g); });
});
svg('circle', { 'class': 'le-spitze', r: 7 }, bildSvg);
svg('path', { 'class': 'le-zwei', d: EDUCATION }, bildSvg);
huelle.appendChild(cv); huelle.appendChild(marke); huelle.appendChild(weiter);
document.body.insertBefore(huelle, document.body.firstChild);

var ruhig = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
var vorbei = false, G = null, gl = null, raf = 0, uhren = [];
var frei = false, wartend = null, organFertig = false;   /* Zusammenspiel mit der App */

function appStarten() { if (frei) return; frei = true; var f = wartend; wartend = null; if (f) setTimeout(f, 0); }
KERN.Start = {
  dann: function (fn) { if (frei) fn(); else wartend = fn; },
  bereit: function () { organFertig = true; }
};

/* ---------- Ende: ausblenden, Grafikspeicher freigeben ---------- */
function ende() {
  if (vorbei) return;
  vorbei = true;
  uhren.forEach(clearTimeout);
  document.removeEventListener('keydown', taste, true);
  huelle.classList.add('le-weg');
  appStarten();
  setTimeout(function () {
    cancelAnimationFrame(raf);
    if (gl) { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    if (huelle.parentNode) huelle.parentNode.removeChild(huelle);
    G = null; gl = null; KERN.StartDaten = null;
  }, 620);
}
function taste(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); ende(); } }
huelle.addEventListener('click', ende);
document.addEventListener('keydown', taste, true);
uhren.push(setTimeout(function () { weiter.classList.add('an'); }, 1200));

/* ---------- Modelldaten nachladen und entpacken ---------- */
function holen() {
  return new Promise(function (ok, fehl) {
    var s = document.createElement('script');
    s.src = 'start/start-daten.js';
    s.onload = function () { if (s.parentNode) s.parentNode.removeChild(s); if (KERN.StartDaten) ok(); else fehl(new Error('Startbildschirm: Daten fehlen')); };
    s.onerror = function () { if (s.parentNode) s.parentNode.removeChild(s); fehl(new Error('Startbildschirm: Daten nicht geladen')); };
    document.head.appendChild(s);
  });
}
function laden(){
  var b=Uint8Array.from(atob(KERN.StartDaten),function(c){return c.charCodeAt(0);});KERN.StartDaten=null;
  return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer().then(function(buf){
    var u=new Uint8Array(buf),h=new DataView(buf).getUint32(0,true),m=JSON.parse(new TextDecoder().decode(u.subarray(4,4+h))),V=4+h;
    function sub(n){return u.subarray(V+m[n][0],V+m[n][0]+m[n][1]);}
    function lauf(a){var i=0;return function(){var r=0,s=0,x;do{x=a[i++];r|=(x&127)<<s;s+=7;}while(x&128);return r;};}
    function zz(x){return x&1?-(x+1)/2:x/2;}
    function netz(k){
      var d=m[k],n=d.n,P=new Float32Array(n*3),L=lauf(sub(k+"P")),c,i,a;
      for(c=0;c<3;c++){a=0;for(i=0;i<n;i++){a+=zz(L());P[i*3+c]=d.lo[c]+a*d.s;}}
      var I=new Uint16Array(d.f*3),hw=0;L=lauf(sub(k+"I"));
      for(i=0;i<I.length;i++){a=hw-L();I[i]=a;if(a===hw)hw++;}
      return {P:P,I:I,N:normalen(P,I),n:n};
    }
    var A=[],nA=0;m.a.c.forEach(function(c){nA+=c;});var L=lauf(sub("aP")),q=[20,20,20,40,8],R=new Float32Array(nA*5);
    for(var c=0;c<5;c++){var s=0;for(var i=0;i<nA;i++){s+=zz(L());R[i*5+c]=s/q[c];}}
    var o=0;m.a.c.forEach(function(c){A.push(R.subarray(o*5,(o+c)*5));o+=c;});
    function quer(b,n,z){z=z||4;var r=new Uint8Array(n*z);for(var i=0;i<n;i++)for(var c=0;c<z;c++)r[i*z+c]=b[c*n+i];return r;}
    var l=netz("l");l.J=quer(sub("lJ"),l.n);l.W=quer(sub("lW"),l.n);l.K=quer(sub("lK"),l.n);l.F=sub("lM").slice(0,l.n);l.H=new Int8Array(sub("lH").slice(0,l.n).buffer);l.G=quer(sub("lH").subarray(l.n),l.n);
    /* Haut mit angespannten Muskeln: Woelbung und neue Lichtkanten */
    var P2=new Float32Array(l.P);for(i=0;i<l.n;i++)for(c=0;c<3;c++)P2[i*3+c]+=l.N[i*3+c]*l.H[i]/40;P2=normalen(P2,l.I);l.M=new Int8Array(l.n*4);for(i=0;i<l.n;i++){for(c=0;c<3;c++)l.M[i*4+c]=P2[i*3+c]*127;l.M[i*4+3]=l.H[i];}
    var hr=sub("hR"),hn=m.h.n;
    l.h={n:hn,k:m.h.k,s:m.h.s,r:m.h.r,ix:new Uint16Array(hr.slice(0,hn*2).buffer),off:new Int8Array(hr.slice(hn*2).buffer),seg:new Int8Array(sub("hP").slice().buffer),at:sub("hA").slice()};var hb=netz("b");hb.K=sub("bK").slice();
    return {l:l,b:hb,s:m.s,A:A};
  });
}
function normalen(P,I){
  var N=new Float32Array(P.length),i,a,b,c,ux,uy,uz,vx,vy,vz,x,y,z,k;
  for(i=0;i<I.length;i+=3){a=I[i]*3;b=I[i+1]*3;c=I[i+2]*3;ux=P[b]-P[a];uy=P[b+1]-P[a+1];uz=P[b+2]-P[a+2];vx=P[c]-P[a];vy=P[c+1]-P[a+1];vz=P[c+2]-P[a+2];
    x=uy*vz-uz*vy;y=uz*vx-ux*vz;z=ux*vy-uy*vx;[a,b,c].forEach(function(j){N[j]+=x;N[j+1]+=y;N[j+2]+=z;});}
  for(i=0;i<N.length;i+=3){k=1/(Math.hypot(N[i],N[i+1],N[i+2])||1);N[i]*=k;N[i+1]*=k;N[i+2]*=k;}
  return N;
}

/* ---------- Mathematik ---------- */
function mul(a,b){var o=new Float32Array(16),i,j;for(i=0;i<4;i++)for(j=0;j<4;j++)o[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];return o;}
function persp(f,s,n,w){var t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/s;o[5]=t;o[10]=(w+n)/(n-w);o[11]=-1;o[14]=2*w*n/(n-w);return o;}
function blick(e,c){var z=[e[0]-c[0],e[1]-c[1],e[2]-c[2]],l=Math.hypot(z[0],z[1],z[2]);z=z.map(function(q){return q/l;});var k=Math.hypot(z[0],z[2]),x=[z[2]/k,0,-z[0]/k],y=[z[1]*x[2],z[2]*x[0]-z[0]*x[2],-z[1]*x[0]];
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*e[0]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1]);}
function weich(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}
/* Kurve durch Stuetzpunkte ohne Ueberschwingen (monoton kubisch) */
function kurve(k){
  var n=k.length,m=[],d=[],i;for(i=0;i<n-1;i++)d.push((k[i+1][1]-k[i][1])/(k[i+1][0]-k[i][0]));
  for(i=0;i<n;i++){if(k[i].length>2)m.push(k[i][2]);else if(i===0||i===n-1)m.push(0);else if(d[i-1]*d[i]<=0)m.push(0);else{var a=k[i][0]-k[i-1][0],b=k[i+1][0]-k[i][0];m.push(3*(a+b)/((2*b+a)/d[i-1]+(b+2*a)/d[i]));}}
  return function(t){if(t<=k[0][0])return k[0][1];if(t>=k[n-1][0])return k[n-1][1];var i=0;while(t>k[i+1][0])i++;var h=k[i+1][0]-k[i][0],s=(t-k[i][0])/h,s2=s*s,s3=s2*s;return (2*s3-3*s2+1)*k[i][1]+(s3-2*s2+s)*h*m[i]+(3*s2-2*s3)*k[i+1][1]+(s3-s2)*h*m[i+1];};
}


/* ---------- Bewegung des Loewen (Zeitkurven, Gelenke) ---------- */
/* ---------- Bewegung des Loewen ---------- */
var T_AUF=2.22,T_DREH=2.75,T_BR=3.85,T_BE=5.30,T_NAME=5.35; // Aufprall, Beginn der halben Drehung, Bruellen von/bis, Name
var K={                                    // Drehpunkte in Ruhehaltung
 pelvis:[-55,86],spine:[-34,88],chest:[-8,88],neck:[36,96],head:[68,113.5],jaw:[81.46,106.48],maul:[108,104],
 t:[[-74,93],[-92,92],[-110,91],[-127,90],[-143,89.5]],
 sc:[24,100],ua:[45.5,79],fa:[28,57],mc:[32.6,22],ft:[34,9],th:[-55,82],sh:[-39,56],mt:[-65.5,34],to:[-60,9]};
/* Absprung: ducken, Vorderpfoten druecken ab, dann strecken Huefte, Knie und Sprunggelenk nacheinander, zuletzt verlassen die Zehen den Boden */
var tV=1.29,tA=1.46,tK=T_AUF-.10,tF=tK-tA;    // Vorderpfoten ab, Hinterpfoten ab, Vorderpfoten auf dem Stein
var CK=[-46,158],vx=335,g=981,vyK;            // Koerpermitte beim Aufkommen
var dyA=98,vy0=(dyA+.5*g*tF*tF)/tF;vyK=vy0-g*tF;
var CA=[CK[0]-vx*tF,CK[1]-dyA],X0=CA[0];
var bod=CA[1]-118;                             // Boden am Absprung
var B={
 x:kurve([[0,X0-46,0],[.30,X0-46,0],[.92,X0-62,0],[1.12,X0-60,40],[tV,X0-37,205],[tA,X0,vx],[tK,CK[0],vx],[tK+.29,-4,38],[tK+.62,4,0],[tK+1.15,2,0],[T_BR-.40,2],[T_BR-.08,-1.5],[T_BR+.20,3],[T_BE-.2,3.5],[T_BE+.5,2]]),
 y:kurve([[0,bod+86,0],[.26,bod+86,0],[.88,bod+74,-10],[1.10,bod+72.5,0],[tV-.04,bod+76,80],[tA,CA[1],vy0],[tK,CK[1],vyK],[tK+.25,145,0],[tK+.95,156,6],[tK+1.3,157.5,0],[T_BR-.42,157.5],[T_BR-.08,159],[T_BR+.20,155.5],[T_BE-.2,156],[T_BE+.5,157.5]]),
 p:kurve([[0,.02],[.30,.02],[.90,.03],[1.10,.10,.9],[tV,.35,2.2],[tA,.70,.6],[tA+.24,.50],[tK-.22,.14],[tK,-.02],[tK+.20,-.09],[tK+.7,.05],[tK+1.2,.06],[T_BR-.40,.06],[T_BR-.08,.09],[T_BR+.20,.05],[T_BE,.05],[T_BE+.5,.06]]),
 s:kurve([[0,.08],[.30,.08],[.92,.33],[1.12,.36],[tV,.18,-2.2],[tA,-.24,-1.2],[tA+.17,-.36],[tK-.2,.26],[tK+.05,.52],[tK+.22,.30],[tK+.9,.0],[tK+1.2,-.02]]),
 n:kurve([[0,-.12],[.30,-.12],[.92,-.42],[1.12,-.46],[tA,-.44],[tA+.35,-.26],[tK,-.05],[tK+.26,-.40],[tK+.75,.10],[tK+1.25,.20],[T_BR-.42,.20],[T_BR-.08,.16],[T_BR+.70,.14],[T_BE,.02],[T_BE+.6,.20]]),
 h:kurve([[0,.02],[.30,.02],[.92,.42],[1.12,.44],[tV,.10],[tA,-.12],[tA+.4,-.10],[tK,-.12],[tK+.26,.30],[tK+.8,-.10],[tK+1.3,-.22],[T_BR-.42,-.22],[T_BR-.08,-.32],[T_BR+.75,.22],[T_BE,.0],[T_BE+.6,-.22]]),
 j:kurve([[0,.45],[T_BR-.25,.45],[T_BR-.08,.25],[T_BR+.18,-.46],[T_BR+.75,-.58],[T_BE-.15,-.46],[T_BE+.10,-.15],[T_BE+.42,.45]]),
 hy:kurve([[tK+.35,0],[T_DREH+.1,.10],[T_BR-.02,1.02],[T_BE-.02,-1.02],[T_DREH+3.6,-.42],[LAENGE,-.38]]),   // ein Bogen von links nach rechts
 tb:kurve([[0,.55],[.30,.55],[.92,-.20],[1.12,-.30],[tV,-.34],[tA,-.14],[tA+.35,-.22],[tK+.1,-.35],[tK+.45,.10],[tK+1.2,.78],[T_BR-.25,.78],[T_BR+.18,.50],[T_BE,.52],[T_BE+.9,.78]]),
 tc:kurve([[0,-.10],[.92,-.10],[1.14,-.14],[tV,-.10],[tA,.03],[tA+.4,.16],[tK+.1,.02],[tK+.5,-.30],[tK+1.3,-.33]]),
 ty:kurve([[0,0],[.55,.05],[.68,-.07],[.82,.08],[.96,-.07],[1.10,.05],[tA,0],[tK+.2,0],[tK+1.4,.05]]),
 sc:kurve([[0,-.02],[.30,-.02],[.95,-.10],[1.12,-.08],[tA,.14],[tA+.25,.20],[tK,.20],[tK+.22,-.22],[tK+.9,0]]),
 gier:kurve([[0,.19],[tA,.19],[tK-.1,.0]]),
 z:kurve([[0,-44],[tA,-44],[tK-.08,0]]),
 su:kurve([[0,0],[.30,0],[.92,6],[1.12,6],[tV,1],[tA,0],[tK,0],[tK+.20,7.5],[tK+.80,1],[tK+1.1,0]]),   // Schulterblaetter gleiten beim Ducken und beim Abfedern nach oben
 /* Mimik: Oberlid (Winkel), Ohren (zurueck), Oberlippe (heben), Nasenfalten, Brauen, Kaumuskel, Nuestern */
 lid:kurve([[0,.10],[.55,.10],[.95,.30],[tV,.18],[tA+.1,.12],[tK-.05,.15],[tK+.12,.85],[tK+.26,.80],[tK+.50,.12],[3.02,.10],[3.12,.98],[3.17,.98],[3.34,.10],[T_BR-.10,.12],[T_BR+.22,.62],[T_BE-.25,.58],[T_BE+.25,.10],[6.40,.08],[6.50,.98],[6.55,.98],[6.72,.08],[8.80,.08],[8.90,.98],[8.95,.98],[9.12,.08]]),
 ohr:kurve([[0,.0],[.5,-.10],[1.0,-.16],[tV,.10],[tA+.1,.55],[tK-.1,.45],[tK+.25,.60],[tK+.8,-.05],[T_BR-.3,-.05],[T_BR+.25,.85],[T_BE-.2,.80],[T_BE+.5,.0]]),
 lefze:kurve([[0,0],[T_BR-.12,0],[T_BR+.22,.20],[T_BR+.8,.24],[T_BE-.2,.20],[T_BE+.25,0]]),
 f0:kurve([[0,.12],[.9,.35],[tA,.45],[tK,.2],[T_BR-.2,.15],[T_BR+.25,1.15],[T_BE-.2,1.1],[T_BE+.4,.12]]),
 f1:kurve([[0,.15],[.9,.85],[tV,1.0],[tK,.4],[tK+.2,.8],[T_BR-.5,.2],[T_BR+.2,1.1],[T_BE-.2,1.0],[T_BE+.4,.18]]),
 f2:kurve([[0,.1],[1.0,.5],[tA,.6],[tK+.1,.8],[tK+.6,.15],[T_BR-.1,.2],[T_BR+.3,.9],[T_BE-.2,.8],[T_BE+.4,.2]]),
 f3:kurve([[0,.1],[1.0,.5],[tV,1.0],[tA,.6],[tK+.2,.6],[T_BR-.3,.3],[T_BR+.2,1.2],[T_BE-.2,1.0],[T_BE+.4,.15]]),
 /* Zehen: Beugung der Endglieder, Spreizen, Krallen; jeweils vorn und hinten */
 zv:kurve([[0,0],[tV-.02,.10],[tV+.09,-.30],[tA+.05,-.34],[tA+.25,-.05],[tK-.12,.04],[tK,.0]]),
 zh:kurve([[0,0],[tA-.02,.16],[tA+.10,-.08],[tA+.25,-.22],[tK-.10,-.12],[tK+.10,.05],[tK+.16,0]]),
 pv:kurve([[0,.03],[.9,.10],[tV-.12,.24],[tV,.10],[tA,-.08],[tK-.16,.12],[tK+.06,.26],[tK+.5,.10],[tK+1.2,.04]]),
 ph:kurve([[0,.03],[.9,.10],[tV,.18],[tA-.08,.28],[tA+.08,-.06],[tK,.0],[tK+.22,.24],[tK+.6,.08],[tK+1.2,.03]]),
 kv:kurve([[0,0],[.85,0],[tV-.16,1],[tV+.02,1],[tA,.25],[tK-.22,.35],[tK-.04,1],[tK+.55,1],[tK+.95,0]]),
 kh:kurve([[0,0],[1.0,.1],[tV,1],[tA,1],[tA+.2,.2],[tK-.05,.4],[tK+.14,1],[tK+.6,1],[tK+1.0,0]]),
 /* Muskelanspannung 0 bis 1: Oberschenkel und Gesaess, Wade, Schulter und Oberarm, Ruecken und Bauch */
 m0:kurve([[0,.10],[.35,.12],[.95,.62],[1.12,.72],[tV+.02,1.15],[tA-.05,1.1],[tA+.14,.15],[tK+.08,.25],[tK+.24,.95],[tK+.55,.75],[tK+1.0,.22]]),
 m1:kurve([[0,.10],[.35,.12],[.95,.50],[1.14,.62],[tV+.09,1.15],[tA,1.15],[tA+.15,.20],[tK+.10,.25],[tK+.26,.90],[tK+.55,.65],[tK+1.0,.20]]),
 m2:kurve([[0,.12],[.35,.15],[.95,.70],[1.12,1.0],[tV-.04,1.1],[tV+.12,.45],[tK-.12,.45],[tK+.10,1.1],[tK+.45,.8],[tK+1.0,.22]]),
 m3:kurve([[0,.10],[.40,.12],[.95,.45],[1.14,.60],[tV+.05,1.0],[tA,1.1],[tA+.22,.30],[tK+.05,.4],[tK+.22,.9],[tK+.7,.25],[T_BR-.15,.25],[T_BR+.15,.8],[T_BE-.2,.75],[T_BE+.3,.2]])
};
/* Pfoten: Stuetzpunkte [Zeit, x, y, Mittelfuss, Pfote, fest, Zehen]; fest 0 = relativ zu Schulter/Huefte, 1 = Punkt in der Welt,
   2 = Zehenspitze steht am Boden, die Pfote rollt darueber ab. Ohne Angabe zeigen die Zehen wie die Pfote. */
function pfote(k,ro){
  var gr=[],i;for(i=0;i<k.length;i++){if(!i||k[i][5]!==k[i-1][5])gr.push([]);gr[gr.length-1].push(k[i]);}
  var kv=gr.map(function(g){return {a:g[0][0],e:g[g.length-1][0],w:g[0][5],x:kurve(g.map(function(q){return [q[0],q[1]];})),y:kurve(g.map(function(q){return [q[0],q[2]];}))};});
  var M=kurve(k.map(function(q){return [q[0],q[3]];})),F=kurve(k.map(function(q){return [q[0],q[4]];})),Z=kurve(k.map(function(q){return [q[0],q.length>6?q[6]:q[4]];}));
  function ort(c,t,J){var x=c.x(t),y=c.y(t);if(c.w===1)return [x,y];if(!c.w)return [J[0]+x,J[1]+y];return plus(plus([x,y],dreh(Z(t),ro[0])),dreh(F(t),ro[1]));}
  return {m:M,f:F,z:Z,
    ort:function(t,J){var i=0;while(i<kv.length-1&&t>=kv[i+1].a)i++;var A=ort(kv[i],t,J);if(t<=kv[i].e||i===kv.length-1)return A;
      var Z_=ort(kv[i+1],t,J),u=weich(kv[i].e,kv[i+1].a,t);return [A[0]+(Z_[0]-A[0])*u,A[1]+(Z_[1]-A[1])*u];}};
}
var RV=[[-10,4.3],[-7,3.5]],RH=[[-9.7,4.3],[-6.8,3.5]],ZV=[41,5.5],ZH=[-53.2,5.5],EV=[45.8,7.6],EH=[-48.9,7.2];   // Zehenspitze zu Zehengelenk zu Pfotengelenk
var oben=77+9,yb=bod+1.2,VX=X0+20,HX=X0-80;                  // Pfotenhoehe auf dem Stein, Absprungpunkt
/* Vorderlauf im Flug: Gelenkwinkel in Grad statt Pfotenort. hu: Oberarm nach vorn, el: Ellbogenwinkel (180 gestreckt),
   ca: Handwurzel gebeugt (negativ: ueberstreckt), pf und ze: Pfote und Zehen gebeugt */
function arm(t,hu,el,ca,pf,ze){
  var g=Math.PI/180,a=B.p(t)+B.sc(t)+hu*g,b=a+(133.9-el)*g,c=b-ca*g,f=c-pf*g,q=plus(plus(dreh(a,minus(K.fa,K.ua)),dreh(b,minus(K.mc,K.fa))),dreh(c,minus(K.ft,K.mc)));
  return [t,q[0],q[1],c,f,0,f-ze*g];
}
var PF={
 vR:pfote([[0,VX,yb,0,0,2,0],[.90,VX,yb,.10,0,2,0],[tV-.17,VX,yb,.04,-.06,2,0],[tV-.09,VX,yb,-.22,-.52,2,0],[tV-.03,VX,yb,-.44,-1.0,2,-.22],[tV,VX,yb,-.55,-1.22,2,-.62],arm(tV+.04,-12,118,28,34,10),arm(tV+.10,-16,96,46,40,16),arm(tA+.03,-2,106,42,42,14),arm(tA+.13,22,134,24,40,10),arm(tA+.25,41,150,10,38,8),arm(tA+.40,48,153,4,34,6),arm(tK-.12,40,147,-3,28,2),arm(tK-.055,30,138,-6,22,-2),
  [tK+.015,35,oben,.42,.14,1,.05],[tK+.065,35,oben,.30,.02,1,0],[tK+.25,35,oben-1,-.34,0,1,0],[tK+.55,35,oben-1,-.12,0,1],[tK+.76,41,oben+6,-.50,-.5,1],[tK+.96,45,79.5,.10,-.14,1]],RV),
 vL:pfote([[0,VX-12,yb,0,0,2,0],[.90,VX-12,yb,.10,0,2,0],[tV-.21,VX-12,yb,.04,-.06,2,0],[tV-.13,VX-12,yb,-.22,-.52,2,0],[tV-.07,VX-12,yb,-.44,-1.0,2,-.22],[tV-.04,VX-12,yb,-.55,-1.22,2,-.62],arm(tV-.005,-14,112,30,34,10),arm(tV+.07,-22,88,56,42,20),arm(tA+.03,-18,84,58,44,18),arm(tA+.16,-6,102,46,42,14),arm(tA+.30,12,122,28,40,10),arm(tA+.44,22,136,10,34,6),arm(tK-.06,26,140,-4,24,0),
  [tK+.05,27,oben,.36,.14,1,.05],[tK+.10,27,oben,.22,.02,1,0],[tK+.27,27,oben-1,-.30,0,1,0],[tK+.60,27,oben-1,-.06,0,1],[tK+.80,31,oben+5,-.35,-.4,1],[tK+1.0,34,83.5,.0,-.06,1]],RV),
 hR:pfote([[0,HX,yb,0,0,2,0],[.30,HX,yb,0,0,2,0],[.92,HX,yb,.42,0,2,0],[1.14,HX,yb,.46,0,2,0],[tV,HX,yb,.26,-.05,2,0],[tV+.07,HX,yb,-.02,-.30,2,0],[tV+.12,HX,yb,-.36,-.76,2,0],[tA-.015,HX,yb,-.70,-1.12,2,-.34],[tA+.01,HX,yb,-.82,-1.26,2,-.75],[tA+.10,-58,-66,-1.05,-1.58,0,-1.75],[tA+.24,-62,-44,-1.22,-1.50,0,-1.60],[tK-.28,-26,-46,-.60,-.7,0],[tK-.02,16,-50,.10,.1,0],[tK+.13,-44,81,.02,.22,1],[tK+.46,-45,80,0,.22,1],[tK+.68,-50,oben+1,-.35,-.3,1],[tK+.88,-55,75,-.04,.28,1]],RH),
 hL:pfote([[0,HX-7,yb,0,0,2,0],[.30,HX-7,yb,0,0,2,0],[.92,HX-7,yb,.42,0,2,0],[1.14,HX-7,yb,.46,0,2,0],[tV-.02,HX-7,yb,.26,-.05,2,0],[tV+.045,HX-7,yb,-.02,-.30,2,0],[tV+.095,HX-7,yb,-.36,-.76,2,0],[tA-.04,HX-7,yb,-.70,-1.12,2,-.34],[tA-.015,HX-7,yb,-.82,-1.26,2,-.75],[tA+.09,-50,-66,-1.0,-1.52,0,-1.70],[tA+.22,-54,-48,-1.10,-1.42,0,-1.52],[tK-.28,-18,-50,-.50,-.6,0],[tK+.0,20,-52,.10,.1,0],[tK+.16,-32,oben+1,.04,0,1],[tK+.9,-32,84,.02,.03,1]],RH)
};
function dreh(a,v){var c=Math.cos(a),s=Math.sin(a);return [v[0]*c-v[1]*s,v[0]*s+v[1]*c];}
var MAUL=[0,0,0];                            // Ort des Mauls, Ursprung der Bruellwelle
var KN=new Float32Array(46*12);
/* Knochenmatrix: Drehung a um z (und b um y) um Ruhepunkt r nach Punkt w */
function knochen(i,a,r,w,b,rz,c){
  b=b||0;rz=rz||0;var ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  var m=[cb*ca,-cb*sa,sb, sa,ca,0, -sb*ca,sb*sa,cb],o=i*12;
  if(c){var cc=Math.cos(c),sc=Math.sin(c);for(var q=0;q<9;q+=3){var u=m[q+1],v=m[q+2];m[q+1]=u*cc+v*sc;m[q+2]=v*cc-u*sc;}}
  for(var k=0;k<3;k++){KN[o+k*4]=m[k*3];KN[o+k*4+1]=m[k*3+1];KN[o+k*4+2]=m[k*3+2];
    KN[o+k*4+3]=(k===2?(w[2]||0):w[k])-(m[k*3]*r[0]+m[k*3+1]*r[1]+m[k*3+2]*rz);}
  return function(q){var x=q[0]-r[0],y=q[1]-r[1],z=(q[2]||0)-rz;return [w[0]+m[0]*x+m[1]*y+m[2]*z,w[1]+m[3]*x+m[4]*y+m[5]*z,(w[2]||0)+m[6]*x+m[7]*y+m[8]*z];};
}
function minus(a,b){return [a[0]-b[0],a[1]-b[1]];}function plus(a,b){return [a[0]+b[0],a[1]+b[1]];}
var win=function(v){return Math.atan2(v[1],v[0]);};
/* Handwurzel unter Last: Mittelhand stellt sich so, dass der Winkel zum Unterarm stimmt (gestreckt bis leicht ueberstreckt, nie eingeknickt) */
var HW=kurve([[0,6],[.30,6],[.95,-4],[tV-.18,-8],[tV-.04,2],[tV+.02,12],[tK,-6],[tK+.20,-16],[tK+.55,-6],[tK+.75,2]]);
function unterarm(S,P,m){
  var A=K.ua,Bk=K.fa,Ck=K.mc,W=minus(P,dreh(m,minus(K.ft,Ck))),v=minus(W,S),l1=Math.hypot(A[0]-Bk[0],A[1]-Bk[1]),l2=Math.hypot(Bk[0]-Ck[0],Bk[1]-Ck[1]),r=Math.max(Math.abs(l1-l2)+2,Math.min((l1+l2)*.992,Math.hypot(v[0],v[1])));
  var q=win(v)-Math.acos((l1*l1+r*r-l2*l2)/(2*l1*r)),E=plus(S,[Math.cos(q)*l1,Math.sin(q)*l1]),b=win(minus(W,E))-win(minus(Ck,Bk));return Math.atan2(Math.sin(b),Math.cos(b));
}
function mittelhand(S,P,m,t,d){
  var k=1-weich(tV-.02-d,tV+.05-d,t)+weich(tK+.02+d,tK+.10+d,t)*(1-weich(tK+.56,tK+.72,t));if(k<=0)return m;
  var a=m,z=HW(t)*Math.PI/180;for(var i=0;i<24;i++)a+=.4*(unterarm(S,P,a)-z-a);return m+(Math.max(-.6,Math.min(1.0,a))-m)*k;
}
function bein(S,P,m,f,i,vz,z,iz){ // S Gelenk, P Pfote, i erster Knochen
  var A=vz?K.ua:K.th,Bk=vz?K.fa:K.sh,Ck=vz?K.mc:K.mt,Dk=vz?K.ft:K.to;
  var W=minus(P,dreh(m,minus(Dk,Ck))),v=minus(W,S),l1=Math.hypot(A[0]-Bk[0],A[1]-Bk[1]),l2=Math.hypot(Bk[0]-Ck[0],Bk[1]-Ck[1]);
  var d0=Math.hypot(v[0],v[1]),r=Math.max(Math.abs(l1-l2)+2,Math.min((l1+l2)*.992,d0)),wa=win(v);
  if(d0>r){W=plus(S,[v[0]*r/d0,v[1]*r/d0]);}
  var x=Math.acos((l1*l1+r*r-l2*l2)/(2*l1*r)),q=wa+(vz?-x:x),E=plus(S,[Math.cos(q)*l1,Math.sin(q)*l1]);
  knochen(i,q-win(minus(Bk,A)),A,S);knochen(i+1,win(minus(W,E))-win(minus(Ck,Bk)),Bk,E);
  var h=knochen(i+2,m,Ck,W),k=knochen(i+3,f,Dk,h(Dk)),R=vz?ZV:ZH,e=vz?EV:EH,j=knochen(iz,z,R,k(R)),zm=(iz&1?1:-1)*13.2;
  /* Endglieder beugen sich fuer sich, Zehen spreizen sich unter Last, Krallen fahren aus */
  j=knochen(iz+4,z+GL[0],e,j(e));var kx=[-2.6*(1-GL[2]),2.05*(1-GL[2])],o=j([e[0]+kx[0],e[1]+kx[1]]);knochen(iz+8,z+GL[0],e,o);
  for(var b=0;b<3;b++){var q=(iz+4*b)*12+10;KN[q]=1+GL[1];KN[q+1]=-GL[1]*zm;}
}
var GL=[0,0,0];                              // Zehen: Beugung der Endglieder, Spreizen, Krallen
/* Gesichtsgelenke haengen am Kopf: Drehung um eine freie Achse durch einen Punkt */
function anhang(i,ei,P,A,w){
  var c=Math.cos(w),s=Math.sin(w),t=1-c,x=A[0],y=A[1],z=A[2],R=[t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c],e=ei*12,o=i*12;
  var d=[0,1,2].map(function(k){return P[k]-(R[k*3]*P[0]+R[k*3+1]*P[1]+R[k*3+2]*P[2]);});
  for(var k=0;k<3;k++){for(var j=0;j<3;j++)KN[o+k*4+j]=KN[e+k*4]*R[j]+KN[e+k*4+1]*R[3+j]+KN[e+k*4+2]*R[6+j];KN[o+k*4+3]=KN[e+k*4]*d[0]+KN[e+k*4+1]*d[1]+KN[e+k*4+2]*d[2]+KN[e+k*4+3];}
}
var AUGE_M=[96.300,119.300,7.500],AUGE_A=[-0.465,0.241,0.852];
function mimik(t){
  var l=B.lid(t),o=B.ohr(t),x=B.lefze(t),A=AUGE_A,M=AUGE_M,zu=.06*weich(6.05,6.13,t)*(1-weich(6.16,6.30,t))*5;
  anhang(41,4,M,A,-l);anhang(42,4,[M[0],M[1],-M[2]],[A[0],A[1],-A[2]],l);
  var q=[.30,-.10,.95];anhang(43,4,[77.4,125.3,12.2],q,o+zu);anhang(44,4,[77.4,125.3,-12.2],[-q[0],-q[1],q[2]],o);
  anhang(45,4,[95,106.5,0],[0,0,1],x);
}
/* Neigung des Kopfes: folgt dem Bogen wie ein Zeiger */
function neigung(t){return .27*B.hy(t)*weich(T_BR-.5,T_BR,t)*(1-weich(T_BE-.1,T_BE+.7,t));}
function kopf(t){return [-B.hy(t),neigung(t),B.p(t)+B.n(t)+B.h(t)];}      // Drehung, Neigung, Nicken
/* Traege Maehne: gedaempfte Feder, die dem Kopf nachschwingt */
var MA=new Float32Array(7);
function maehne(t){
  var N=72,dt=1/64,z=t-N*dt,x,v=[0,0,0],i,k;
  function ziel(q){var a=kopf(q);a[2]+=.0005*(B.y(q+.01)-B.y(q-.01))/.02;return a;}
  x=ziel(z);for(i=0;i<N;i++){z+=dt;var g=ziel(z);for(k=0;k<3;k++){v[k]+=(95*(g[k]-x[k])-8.5*v[k])*dt;x[k]+=v[k]*dt;}}
  MA[6]=Math.min(.24,.075*Math.hypot(v[0],v[1],v[2]));         // Fliehkraft: Straehnen fliegen nach aussen
  var j=kopf(t),d=[x[0]-j[0]-.12*v[0]+.10*drehung(t)[1],x[1]-j[1]-.05*v[1],x[2]-j[2]-.05*v[2]-.0005*(B.y(t+.01)-B.y(t-.01))/.02],b=j[0],a=j[2],cb=Math.cos(b),sb=Math.sin(b),ca=Math.cos(a),sa=Math.sin(a);
  var gr=Math.hypot(d[0],d[1],d[2]),kl=gr>.75?.75/gr:1;d=d.map(function(q){return q*kl;});
  MA[0]=d[1]*cb*ca+d[2]*sb;MA[1]=d[0]+d[1]*sa;MA[2]=-d[1]*sb*ca+d[2]*cb;
}
/* Drehung: von Anfang an rechtsherum, nie zurueck. Vorn, beim Bruellen, etwas langsamer. */
var DW=kurve([[-.5,-1.44],[2.2,.30,.62],[3.5,1.10],[5.0,1.88],[6.3,2.97],[7.6,Math.PI]]),HOCH=0;      // HOCH: 1 bei schmalem Hochformat
function winkel(t){return DW(t)+.25*HOCH*(1-weich(2.2,5.2,t));}
function mitdrehen(t){return weich(tK-.03,tK+.20,t);}                                             // ab der Landung dreht der Loewe mit
function drehung(t){return [winkel(t),(winkel(t+.01)-winkel(t-.01))/.02*mitdrehen(t)];}
/* Vor der Landung springt der Loewe aus einem ruhenden Raum auf den schon drehenden Stein */
function vorlauf(t){var e=tK+.20,N=40,h=(e-t)/N,f=0;if(h<=0)return 0;for(var i=0;i<N;i++){var q=t+(i+.5)*h;f-=(winkel(q+.01)-winkel(q-.01))/.02*(1-mitdrehen(q))*h;}return f;}
/* Verwandlung Stein zu Gehirn: Hoehe der Uebergangszone, steigt waehrend der ganzen Drehung */
function pegel(t){var x=Math.max(0,Math.min(1,(t-T_DREH-.05)/3.3));return x>0?-56+224*(.35*x*x*(3-2*x)+.65*x):-98;}
/* Der Stein ist oben etwas hoeher als das Gehirn: Der Loewe sinkt mit der Verwandlung sanft mit */
function hub(t){return 3.5*weich(tK+.5,tK+1,t)*(1-weich(85,150,pegel(t)));}
function haltung(t){
  var zit=.35*weich(.8,1.0,t)*(1-weich(1.14,1.22,t))*Math.sin(t*88);          // Zittern der angespannten Muskeln
  var at=weich(tK+1,tK+1.6,t)*Math.sin((t-tK)*2.6),bebt=weich(T_BR+.05,T_BR+.16,t)*(1-weich(T_BE-.3,T_BE,t)),ro=neigung(t);
  var C=[B.x(t),B.y(t)+.7*at+zit],p=B.p(t)+.008*at,s=B.s(t),t1=p+s*.5,t0_=p+s;
  var ch=knochen(2,p,K.chest,C),Sp=minus(C,dreh(t1,minus(K.chest,K.spine))),sp=knochen(1,t1,K.spine,Sp);
  var Pe=minus(Sp,dreh(t0_,minus(K.spine,K.pelvis))),pe=knochen(0,t0_,K.pelvis,Pe);
  var hy=B.hy(t),n=p+B.n(t)-.012*at,ne=knochen(3,n,K.neck,ch(K.neck),-hy*.5,0,ro*.4);
  var kw=n+B.h(t)+.02*at,ko=knochen(4,kw,K.head,ne(K.head),-hy,0,ro);
  knochen(28,kw+B.j(t)+.014*bebt*Math.sin(t*53),K.jaw,ko(K.jaw),-hy,0,ro);MAUL=ko(K.maul);mimik(t);
  var dp=ne([60,108]);maehne(t);MA[3]=dp[0];MA[4]=dp[1];MA[5]=dp[2];
  var q=pe(K.t[0]),a=t0_+B.tb(t),ty=B.ty(t)-.10*neigung(t-.12)/.27+.10*weich(tK+.6,tK+1.4,t)*Math.sin((t-tK)*2.1);
  for(var i=0;i<5;i++){a+=B.tc(t)*(i?1.25:.4)+.05*at*i*.4;var f=knochen(5+i,a,K.t[i],q,ty*(i+1));if(i<4)q=f(K.t[i+1]);}
  [["vR",15,1,29],["vL",10,1,30],["hR",24,0,31],["hL",20,0,32]].forEach(function(e){
    var P=PF[e[0]],vz=e[2],i=e[1],J;GL=vz?[B.zv(t),B.pv(t),B.kv(t)]:[B.zh(t),B.ph(t),B.kh(t)];
    if(vz){J=knochen(i,p+B.sc(t),K.sc,plus(ch(K.sc),[0,B.su(t)]))(K.ua);i++;}else J=pe(K.th);
    var O=P.ort(t,J),m=P.m(t);bein(J,O,vz?mittelhand(J,O,m,t,e[0]==="vL"?.04:0):m,P.f(t),i,vz,P.z(t),e[3]);
  });
}


/* ---------- Fell und Maehne ---------- */
/* ---------- Fell und Maehne: jedes Haar ein eigenes Band ---------- */
/* Aus wenigen Leitstraehnen entstehen beim Start tausende Haare. Gleiche Startzahl, also sieht jeder dasselbe Tier. */
function haare(l,h){
  var saat=90210;function z(){saat=(saat*16807)%2147483647;return saat/2147483647;}
  var P=l.P,N=l.N,K=l.K,LJ=l.J,LW=l.W,k=h.k,n=h.n,KIND=18,i,c,j,a,b,q,s,t,u,y,x;
  function puffer(m){var r=new ArrayBuffer(m*32);return {b:r,f:new Float32Array(r),i:new Int8Array(r),u:new Uint8Array(r),w:new Uint32Array(r),o:0};}
  var J4=new Uint32Array(LJ.buffer,LJ.byteOffset,l.n),W4=new Uint32Array(LW.buffer,LW.byteOffset,l.n);
  function punkt(B,px,py,pz,tx,ty,tz,br,v,rnd,s,al,ao,sw){          // br: Seite mal Breite
    var f=B.o*8,o=f*4,I8=B.i,U=B.u,n3=v*3;B.f[f]=px;B.f[f+1]=py;B.f[f+2]=pz;I8[o+12]=tx*127;I8[o+13]=ty*127;I8[o+14]=tz*127;I8[o+15]=br*127;
    I8[o+16]=N[n3]*127;I8[o+17]=N[n3+1]*127;I8[o+18]=N[n3+2]*127;I8[o+19]=rnd*127;B.w[f+5]=J4[v];B.w[f+6]=W4[v];U[o+28]=s*255;U[o+29]=al*255;U[o+30]=ao*255;U[o+31]=sw*255;B.o++;}
  /* --- Leitstraehnen auspacken --- */
  var G=new Float32Array(n*k*3);for(i=0;i<n;i++)for(c=0;c<3;c++){x=P[h.ix[i]*3+c]+h.off[c*n+i]*h.r;for(j=0;j<k;j++){if(j)x+=h.seg[(c*(k-1)+j-1)*n+i]*h.s;G[(i*k+j)*3+c]=x;}}
  var M=puffer(n*KIND*k*2),ix=new Uint32Array(n*KIND*(k-1)*6),io=0,pt=new Float32Array(k*3);
  for(c=0;c<KIND;c++)for(i=0;i<n;i++){
    var w=h.at[i]/255,al=h.at[n+i]/255,sw=h.at[2*n+i]/255,ho=h.at[3*n+i]/255,tast=w<.1,v=h.ix[i],g=i*k*3;if(tast&&c)continue;
    var nx=N[v*3],ny=N[v*3+1],nz=N[v*3+2],dx=G[g+3]-G[g],dy=G[g+4]-G[g+1],dz=G[g+5]-G[g+2];
    var ex=dy*nz-dz*ny,ey=dz*nx-dx*nz,ez=dx*ny-dy*nx,le=Math.hypot(ex,ey,ez)||1;ex/=le;ey/=le;ez/=le;
    var fx=ny*ez-nz*ey,fy=nz*ex-nx*ez,fz=nx*ey-ny*ex,wi=z()*6.283,ra=tast?0:Math.sqrt(z())*(.6+1.7*w),x1=Math.cos(wi)*ra,x2=Math.sin(wi)*ra,lf=tast?1:.70+.30*z(),wild=z()<.16?1:0,rnd=z()*2-1,ph=z()*6.283,hoch=(z()-.35)*1.6*w,bd=M.o;
    for(j=0;j<k;j++){s=j/(k-1);u=s*lf*(k-1);b=Math.min(k-2,Math.floor(u));y=u-b;var zu=1-(wild?.10:.62)*Math.pow(s,1.15),kr=x1*zu+(tast?0:(.22+.5*wild)*w*s*Math.sin(s*7+ph)),k2=x2*zu,lu=hoch*s*(1.3-s);q=g+b*3;
      pt[j*3]=G[q]*(1-y)+G[q+3]*y+ex*kr+fx*k2+nx*lu;pt[j*3+1]=G[q+1]*(1-y)+G[q+4]*y+ey*kr+fy*k2+ny*lu;pt[j*3+2]=G[q+2]*(1-y)+G[q+5]*y+ez*kr+fz*k2+nz*lu;}
    for(j=0;j<k;j++){a=Math.max(0,j-1)*3;b=Math.min(k-1,j+1)*3;q=j*3;dx=pt[b]-pt[a];dy=pt[b+1]-pt[a+1];dz=pt[b+2]-pt[a+2];le=Math.hypot(dx,dy,dz)||1;dx/=le;dy/=le;dz/=le;
      s=j/(k-1);var br=tast?.16*(1-.7*s):(.22+.20*w)*(1-Math.pow(s,2.4)*.86)*(j?1:.8);punkt(M,pt[q],pt[q+1],pt[q+2],dx,dy,dz,br,v,rnd,s,al,ho,sw);punkt(M,pt[q],pt[q+1],pt[q+2],dx,dy,dz,-br,v,rnd,s,al,ho,sw);
      if(j){q=bd+j*2;ix[io++]=q-2;ix[io++]=q-1;ix[io++]=q;ix[io++]=q;ix[io++]=q-1;ix[io++]=q+1;}}
  }
  /* --- Kurzfell: Haare gleichmaessig ueber die Haut verteilt, Strich vom Kopf nach hinten, die Beine hinab, auf den Pfoten nach vorn --- */
  var I=l.I,m=I.length/3,su=new Float32Array(m+1),NF=30000,F=puffer(NF*3);
  for(i=0;i<m;i++){a=I[i*3]*3;b=I[i*3+1]*3;c=I[i*3+2]*3;var ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
    var fl=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx),fe=(l.F[a/3]+l.F[b/3]+l.F[c/3])/765;su[i+1]=su[i]+(fe>.5?fl*(P[a]>78?4.2:1):0);}
  var BEIN=new Float32Array(46),FUSS=new Float32Array(46);[[10,.35],[15,.35],[11,.8],[16,.8],[20,.55],[24,.55],[21,.9],[25,.9]].forEach(function(q){BEIN[q[0]]=q[1];});[12,17,22,26].forEach(function(q){BEIN[q]=1;});
  for(i=13;i<41;i++)if(i>28||[13,14,18,19,23,27].indexOf(i)>=0){BEIN[i]=1;if(i>28||i%5===4||i===23||i===27)FUSS[i]=1;}FUSS[13]=FUSS[18]=0;
  var F2=new Uint32Array(NF*6),M4=new Uint32Array(l.M.buffer),G4=new Uint32Array(l.G.buffer);                  // Muskelwerte fuer das Kurzfell
  for(i=0,j=0;i<NF;i++){
    x=(i+z())/NF*su[m];while(j<m-1&&su[j+1]<x)j++;
    var y1=Math.sqrt(z()),y2=z(),B1=1-y1,B2=y1*(1-y2),B3=y1*y2,V0=I[j*3],V1=I[j*3+1],V2=I[j*3+2];v=B1>B2?(B1>B3?V0:V2):(B2>B3?V1:V2);a=V0*3;b=V1*3;c=V2*3;
    var ox=P[a]*B1+P[b]*B2+P[c]*B3,oy=P[a+1]*B1+P[b+1]*B2+P[c+1]*B3,oz=P[a+2]*B1+P[b+2]*B2+P[c+2]*B3,be=0,pf=0;nx=N[v*3];ny=N[v*3+1];nz=N[v*3+2];
    for(c=0;c<4;c++){t=LW[v*4+c]/255;be+=BEIN[LJ[v*4+c]]*t;pf+=FUSS[LJ[v*4+c]]*t;}
    var ks=ox>76&&oy>88;if(ks){dx=ox-117;dy=(oy-111)*1.1;dz=oz*1.1;}else{dx=-1+.85*be+pf;dy=-.30-.9*be+.45*pf;dz=0;}
    le=Math.hypot(dx,dy,dz);dx/=le;dy/=le;dz/=le;t=(dx*nx+dy*ny+dz*nz)-((ks?.06:.13)+.09*z());dx+=-nx*t+(z()-.5)*(ks?.12:.20);dy+=-ny*t+(z()-.5)*(ks?.12:.20);dz+=-nz*t+(z()-.5)*(ks?.12:.20);le=Math.hypot(dx,dy,dz)||1;dx/=le;dy/=le;dz/=le;
    var L=ks?.55+.95*Math.min(1,Math.max(0,(110-ox)/24))+.3*z():(2.0+1.1*z())*(1-.40*be-.40*pf)+(ny<-.6&&oy>50?1.4:0),bw=ks?.11:.20;
    F.o=((i*7919)%NF)*3;for(c=0;c<3;c++){F2[(F.o+c)*2]=M4[v];F2[(F.o+c)*2+1]=G4[v];}al=K[v*4+1]/255;ho=K[v*4]/255;rnd=z()*2-1;
    punkt(F,ox-nx*.15,oy-ny*.15,oz-nz*.15,dx,dy,dz,bw,v,rnd,0,al,ho,0);punkt(F,ox-nx*.15,oy-ny*.15,oz-nz*.15,dx,dy,dz,-bw,v,rnd,0,al,ho,0);punkt(F,ox+dx*L,oy+dy*L,oz+dz*L,dx,dy,dz,0,v,rnd,1,al,ho,0);
  }
  return {M:M.b,I:ix.subarray(0,io),F:F.b,F2:F2,nF:NF*3};
}


/* ---------- Grafik (WebGL2) ---------- */
/* ---------- Grafik ---------- */
function grafik(D){
  function sh(t,q){var s=gl.createShader(t);gl.shaderSource(s,"#version 300 es\nprecision highp float;\n"+q);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
  function prog(v,f){var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));
    ["aP","aN","aJ","aW","aQ","aT","aM","aG"].forEach(function(n,i){gl.bindAttribLocation(p,i,n);});gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    var u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var a=gl.getActiveUniform(p,i).name;u[a.replace("[0]","")]=gl.getUniformLocation(p,a);}return {p:p,u:u};}
  function vao(at,ix){var v=gl.createVertexArray();gl.bindVertexArray(v);at.forEach(function(a){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,a.d,gl.STATIC_DRAW);gl.enableVertexAttribArray(a.o);
      if(a.i)gl.vertexAttribIPointer(a.o,a.n,gl.UNSIGNED_BYTE,0,0);else gl.vertexAttribPointer(a.o,a.n,a.d instanceof Uint8Array?gl.UNSIGNED_BYTE:a.d instanceof Int8Array?gl.BYTE:gl.FLOAT,!(a.d instanceof Float32Array),0,0);});
    if(ix){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);}gl.bindVertexArray(null);return {v:v,n:ix?ix.length:0};}

  /* --- Loewe --- */
  var loewe=vao([{o:0,n:3,d:D.l.P},{o:1,n:3,d:D.l.N},{o:2,n:4,d:D.l.J,i:1},{o:3,n:4,d:D.l.W},{o:4,n:4,d:D.l.K},{o:6,n:4,d:D.l.M},{o:7,n:4,d:D.l.G}],D.l.I);gl.vertexAttrib4f(6,0,0,0,0);gl.vertexAttrib4f(7,0,0,0,0);
  function haarvao(b,ix,mu){var v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);
    [[0,3,gl.FLOAT,0],[5,4,gl.BYTE,12],[1,4,gl.BYTE,16],[3,4,gl.UNSIGNED_BYTE,24],[4,4,gl.UNSIGNED_BYTE,28]].forEach(function(a){gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],a[2],a[2]!==gl.FLOAT,32,a[3]);});gl.enableVertexAttribArray(2);gl.vertexAttribIPointer(2,4,gl.UNSIGNED_BYTE,32,20);
    if(mu){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,mu,gl.STATIC_DRAW);gl.enableVertexAttribArray(6);gl.vertexAttribPointer(6,4,gl.BYTE,true,8,0);gl.enableVertexAttribArray(7);gl.vertexAttribPointer(7,4,gl.UNSIGNED_BYTE,true,8,4);}
    if(ix){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);}gl.bindVertexArray(null);return {v:v,n:ix?ix.length:0};}
  var ha=haare(D.l,D.l.h),maehneV=haarvao(ha.M,ha.I),fellV=haarvao(ha.F,null,ha.F2),fellN=ha.nF;ha=null;
  /* --- Gehirn mit Lage im Stein --- */
  var H=D.s.h,nF=H.length/4,bP=D.b.P,Q=new Float32Array(bP.length);
  for(var i=0;i<bP.length;i+=3){var x=bP[i],y=bP[i+1],z=bP[i+2],r=1e9;for(var k=0;k<nF;k++){var d=H[k*4]*x+H[k*4+1]*y+H[k*4+2]*z;if(d>1e-3)r=Math.min(r,-H[k*4+3]/d);}r=Math.min(r,1.5);Q[i]=x*r;Q[i+1]=y*r;Q[i+2]=z*r;}
  var hirn=vao([{o:0,n:3,d:bP},{o:1,n:3,d:D.b.N},{o:4,n:3,d:Q},{o:3,n:1,d:D.b.K}],D.b.I);
  /* --- Stein: Flaechen und Kanten --- */
  var sp=D.s.p,SP=[],SN=[],SI=[],SK=[];
  D.s.f.forEach(function(f){var h=f[0]*4,e=f.slice(1),b=SP.length/3;e.forEach(function(j){SP.push(sp[j*3],sp[j*3+1],sp[j*3+2]);SN.push(H[h],H[h+1],H[h+2]);});
    for(var j=1;j<e.length-1;j++)SI.push(b,b+j,b+j+1);
    e.forEach(function(a,j){var c=e[(j+1)%e.length];if(a<c)SK.push([a,c]);});});
  var stein=vao([{o:0,n:3,d:new Float32Array(SP)},{o:1,n:3,d:new Float32Array(SN)}],new Uint16Array(SI));
  /* --- Baender (Gefaesse, Kanten): zur Kamera gedrehte Streifen --- */
  function baender(L){var P=[],T=[],S=[],I=[];L.forEach(function(l){var n=l.length;for(var i=0;i<n;i++){var a=l[Math.max(0,i-1)],c=l[Math.min(n-1,i+1)];for(var s=-1;s<2;s+=2){P.push(l[i][0],l[i][1],l[i][2]);T.push(c[0]-a[0],c[1]-a[1],c[2]-a[2]);S.push(l[i][3],l[i][4],s);}
      if(i){var b=P.length/3-4;I.push(b,b+1,b+2,b+2,b+1,b+3);}}});
    return vao([{o:0,n:3,d:new Float32Array(P)},{o:1,n:3,d:new Float32Array(T)},{o:4,n:3,d:new Float32Array(S)}],new Uint16Array(I));}
  var adern=baender(D.A.map(function(a){var l=[];for(var i=0;i<a.length;i+=5)l.push([a[i],a[i+1],a[i+2],a[i+3],a[i+4]]);return l;}));
  var kanten=baender(SK.map(function(e){var l=[];for(var i=0;i<=6;i++){var u=i/6;l.push([0,1,2].map(function(c){return sp[e[0]*3+c]*(1-u)+sp[e[1]*3+c]*u;}).concat([.55,0]));}return l;}));
  /* --- Funken: Nervenimpulse auf der Hirnoberflaeche --- */
  var NF=ANZAHL_FUNKEN,fu=new Float32Array(NF*6*8),funkV=gl.createVertexArray(),funkB=gl.createBuffer();
  gl.bindVertexArray(funkV);gl.bindBuffer(gl.ARRAY_BUFFER,funkB);gl.bufferData(gl.ARRAY_BUFFER,fu.byteLength,gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,3,gl.FLOAT,false,32,12);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,32,24);gl.bindVertexArray(null);
  var wege=nervenwege(D.b);
  var leer=gl.createVertexArray();

  /* --- Shader --- */
  var KOPF="uniform mat4 uV,uM;uniform vec3 uA;uniform vec4 uR;uniform float uT,uW,uScan,uAn,uL;float ruf(vec3 p){float d=distance(p,uR.xyz)-uR.w;return exp(-d*d/420.)*exp(-uR.w/240.)*step(0.,uR.w);}";
  var WELLE="float rausch(vec3 p){return sin(p.x*.21+p.y*.13)*sin(p.y*.17-p.z*.19)*sin(p.z*.23+p.x*.11);}float welle(vec3 p){return sin(p.x*.045+uT*1.7)*4.+sin(p.z*.055-uT*1.2)*4.+sin((p.x+p.z)*.09+uT*2.3)*1.5;}"+
   "float front(vec3 p){return uW-p.y+welle(p);}float bauen(vec3 p,float b){return smoothstep(0.,46.,b-p.y+welle(p));}";       // weiche, leicht fliessende Uebergaenge von unten nach oben
  var HAUT="in vec3 aP;in uvec4 aJ;in vec4 aW,aM,aG;uniform vec4 uMu;uniform float uHe;uniform vec4 uMi;uniform vec4 uB[138];uniform vec4 uG;uniform vec2 uF;vec4 A0,A1,A2;float hw;void haut(){hw=0.;A0=vec4(0.);A1=A0;A2=A0;for(int i=0;i<4;i++){int j=int(aJ[i])*3;if(j==9||j==12||j==84||j>=123)hw+=aW[i];A0+=uB[j]*aW[i];A1+=uB[j+1]*aW[i];A2+=uB[j+2]*aW[i];}}"+
   "vec3 hp(vec3 q){vec4 v=vec4(q,1.);return vec3(dot(A0,v),dot(A1,v),dot(A2,v));}vec3 hd(vec3 q){return vec3(dot(A0.xyz,q),dot(A1.xyz,q),dot(A2.xyz,q));}"+
   "vec3 dy(vec3 p,float w){float s=sin(w),k=cos(w);return vec3(p.x*k+p.z*s,p.y,-p.x*s+p.z*k);}vec3 raum(vec3 p){p.x-=uG.z;p=dy(p,uG.x);p.x+=uG.z;p.z+=uG.y;p.y+=uG.w;p.x-=uF.y;p=dy(p,uF.x);p.x+=uF.y;return p;}vec3 raumd(vec3 n){return dy(dy(n,uG.x),uF.x);}";
  var LICHT="float bau(vec3 r){return uScan-r.y-r.x*.05+3.*sin(r.x*.07+uT*3.);}vec3 L1(){return normalize(vec3(.62,.70,.50*uL));}vec3 L2(){return normalize(vec3(-.80,.35,.15-.35*uL));}"+
   "vec3 ton(float a){a=max(a,0.);a=a*a*(1.75-.75*min(a,1.))+.10*a;a=min(a,.70+.30*(1.-exp(-(a-.70)*1.6)));return mix(vec3(.02,.20,.34),mix(vec3(.16,.62,.86),vec3(.80,.97,1.),smoothstep(.35,1.05,a)),smoothstep(0.,.42,a))*a;}";   // Hologrammfarben: dunkel tiefblau, hell fast weiss
  var vL=KOPF+HAUT+"in vec3 aN;in vec4 aQ;out vec3 vN,vP,vR;out vec4 vK;void main(){vK=aQ;haut();float ak=dot(aG,aP.x>74.&&aP.y>88.?uMi:uMu),hb=aM.w*3.175;vK.y*=min(1.42,1.+.42*ak*hb)*uHe;vP=raum(hp(aP+aN*hb*ak));vN=raumd(hd(mix(aN,aM.xyz,ak*1.15)));vR=aP;gl_Position=uM*uV*vec4(vP,1.);}";
  var AUSG="out vec4 o;";
  var fL=KOPF+LICHT+"in vec3 vN,vP,vR;in vec4 vK;"+AUSG+
   "void main(){float e=bau(vR);if(e<0.)discard;float da=smoothstep(0.,48.,e);if(uAn>.5){o=vec4(0.);return;}vec3 n=normalize(vN),v=normalize(uA-vP);if(!gl_FrontFacing)n=-n;"+
   "float ao=vK.x,al=vK.y,gl=vK.z,nv=max(0.,dot(n,v)),r=pow(1.-nv,3.),d1=max(0.,dot(n,L1())),d2=max(0.,dot(n,L2()));vec3 h=normalize(L1()+v);float sp=pow(max(0.,dot(n,h)),mix(14.,70.,gl));"+
   "if(vK.w>.75){vec3 c=vec3(AUGE.xy,AUGE.z*sign(vR.z)),b=normalize(vR-c);float g=dot(b,normalize(vec3(0.92,0.01,0.38*sign(vR.z))));vec2 ir=vec2(b.z-.41*sign(vR.z),b.y);al=mix(.12,.80,smoothstep(.62,.70,g))*(1.-.55*smoothstep(.80,.70,g))*(.86+.14*sin(atan(ir.y,ir.x)*17.));al*=1.-.97*smoothstep(.945,.962,g);al*=1.-.70*smoothstep(.0,.50,b.y);r=0.;sp=pow(max(0.,dot(n,normalize(v+vec3(.25,.75,.1)))),260.)*1.6;ao=1.;}"+
   "else if(vK.w<.25&&vR.x>99.5&&vR.x<110.5&&vR.y>102.8&&vR.y<109.4&&abs(vR.z)>5.5){vec2 q=vec2((vR.x-99.5)/2.1+.5*floor((vR.y-102.8)/1.45),(vR.y-102.8)/1.45);q=fract(q)-.5;al*=1.-.62*(1.-smoothstep(.12,.24,length(q)))*(1.-gl);}"+
   "float un=vR.x>86.&&vR.y>90.?.48*max(0.,dot(n,normalize(vec3(.45,-.62,.45*uL)))):0.,a=al*(.10+.16*ao+ao*(.80*d1+.26*d2+un)+(vK.w>.75?.34:0.))+sp*mix(.05,.55,gl)*ao+r*.42*mix(ao,1.,.3)*(1.-.6*gl);"+
   "float z=vP.y*.62,w=fwidth(z);a*=1.-.10*(1.-smoothstep(.10,.10+max(w,.08),abs(fract(z)-.5)))*(1.-smoothstep(.35,.8,w));float s=da*(1.-da)*4.;"+
   "o=vec4(ton(a*(1.17+.30*ruf(vP)))*da+vec3(.10,.42,.55)*s*(.12+.5*r),1.);}";
  /* Haare: Licht je Haarpunkt statt je Bildpunkt gerechnet, das entlastet schwache Tablets */
  var vA=KOPF+HAUT+LICHT+"in vec4 aN,aQ,aT;uniform vec3 uMd,uMp;uniform float uMf,uPxH,uBr,uFell;out vec4 vC;"+
   "void main(){haut();float s=aQ.x,al=aQ.y,ao=aQ.z,rn=aN.w,ak=dot(aG,aP.x>74.&&aP.y>88.?uMi:uMu),hb=aM.w*3.175;al*=min(1.42,1.+.42*ak*hb)*uHe;vec3 p=hp(aP+aN.xyz*hb*ak),n=hd(ak>0.?mix(aN.xyz,aM.xyz,ak*1.15):aN.xyz),t=hd(aT.xyz);float sp=aQ.w*pow(s,1.25)*(.30+.70*hw);if(sp>.004){vec3 d=p-uMp;float l=length(d);l*=1.+uMf*sp;vec3 g=uMd*sp*(1.55+.30*rn+.28*sin(aP.x*.12+aP.y*.10+aP.z*.16));p=uMp+normalize(d+cross(g,d))*l;t=normalize(t+cross(g,t));}"+
   "vec3 vP=raum(p);n=normalize(raumd(n));t=normalize(raumd(t));vec4 a4=uV*vec4(vP,1.);vec3 b=mat3(uV)*t;vec2 q2=normalize(vec2(-b.y,b.x)+1e-5);float px=-a4.z*uPxH,w=abs(aT.w)*uBr,m=max(w,px*.55),dk=min(1.,(w+px*.15)/(px*.7));if(w<1e-4&&s>.5){m=0.;dk=1.;}a4.xy+=q2*sign(aT.w)*m;gl_Position=uM*a4;"+
   "float e=bau(aP),da=smoothstep(0.,48.,e);vec3 v=normalize(uA-vP),l=L1(),h=normalize(l+v);float r=pow(1.-abs(dot(n,v)),2.5);"+
   "float d1=clamp(dot(n,l)*.72+.28,0.,1.),d2=clamp(dot(n,L2())*.7+.3,0.,1.),tl=dot(t,l),fa=sqrt(max(0.,1.-tl*tl));vec3 t1=normalize(t+n*(.16*rn-.06)),t2=normalize(t+n*(.18+.16*rn));float a1=dot(t1,h),a2=dot(t2,h);float s1=pow(max(1e-4,1.-a1*a1),45.),s2=pow(max(1e-4,1.-a2*a2),11.),a;"+
   "if(uFell>.5)a=al*(1.+.15*rn*dk)*(.12+.18*ao+ao*(.82*d1*d1*(.45+.55*fa)+.24*d2+(aP.x>86.&&aP.y>90.?.48*max(0.,dot(n,normalize(vec3(.45,-.62,.45*uL)))):0.)))+(.09*s2+.04*s1)*ao*d1*dk*dk+r*mix(.10,.26+.22*s,dk*dk)*mix(ao,1.,.3);"+
   "else{float ti=mix(.62,1.,ao)*mix(mix(.80,.10,smoothstep(.12,.50,aQ.w)),1.,smoothstep(.02,.62,s));a=al*(1.+.34*rn)*ti*(.10+.82*d1*fa+.26*d2+.26*abs(dot(n,v)))+ti*d1*(.34*s1+.20*s2*al)+r*s*s*.30*ti;}"+
   "a*=mix(.62,1.,dk)*mix(.86,1.02,uFell);vC=vec4(ton(a*(1.22+.22*ruf(vP)))*da+vec3(.10,.42,.55)*da*(1.-da)*.64*s,e);}";
  var fA="in vec4 vC;"+AUSG+"void main(){if(vC.w<0.)discard;o=vec4(vC.rgb,1.);}";
  var vH=KOPF+WELLE+"in vec3 aP,aN,aQ;in float aW;out vec3 vN,vP,vR;out float vF,vK;void main(){vK=aW;float w=front(vec3(aQ.x,max(aQ.y,aP.y),aQ.z));float m=smoothstep(0.,66.,w);vec3 p=mix(aQ,aP,m);vF=w;vP=p;vN=normalize(mix(normalize(aQ),aN,smoothstep(.0,.7,m)));vR=aP;gl_Position=uM*uV*vec4(p,1.);}";
  var fH=KOPF+"in vec3 vN,vP,vR;in float vF,vK;"+AUSG+
   "uniform float uInnen;void main(){float stiel=smoothstep(-86.,-46.,vR.y);if(uAn>.5){if(vF>0.&&stiel<.35||uAn<1.5&&vF<58.)discard;o=vec4(0.);return;}if(vF<14.)discard;float da=smoothstep(14.,72.,vF);vec3 n=normalize(vN),v=normalize(uA-vP);float nv=abs(dot(n,v)),r=pow(1.-nv,2.);"+
   "float z=vR.y*.36;float w=fwidth(z);float li=1.-smoothstep(.09,.09+max(w,.08),abs(fract(z)-.5));float kl=smoothstep(-14.,-24.,vR.y)*smoothstep(-20.,-32.,vR.x);z=(vR.y+vR.x*.12)*.62;li=mix(li,1.-smoothstep(.12,.12+max(fwidth(z),.10),abs(fract(z)-.5)),kl);li*=1.-smoothstep(.35,.8,w);"+
   "float key=max(0.,dot(n,normalize(vec3(.3,.8,.6*uL))));float a=uInnen>.5?.012+.05*r:(.012+.34*r*(.3+.7*vK)+(.05+.26*key*key)*vK*vK+li*(.02+.10*key+kl*.16)*max(vK,kl*.6));"+
   "float s=da*(1.-da)*4.;vec3 c=mix(vec3(.07,.47,.70),vec3(.42,.87,1.),clamp(r*.8+key*.4*vK,0.,1.));o=vec4(c*(a*(1.+2.4*ruf(vP))*da*mix(.34,1.,smoothstep(.45,1.,da))+(uInnen>.5?0.:.015+li*.07+r*.07)*s)*stiel,1.);}";
  var vS=KOPF+WELLE+"in vec3 aP,aN;out vec3 vN,vP;void main(){vP=aP;vN=aN;gl_Position=uM*uV*vec4(aP,1.);}";
  var fS=KOPF+WELLE+"in vec3 vN,vP;"+AUSG+
   "uniform float uBau;void main(){float da=bauen(vP,uBau),wg=smoothstep(12.,68.,front(vP));if(da<=0.||wg>=1.||dot(vN,uA-vP)<0.)discard;if(uAn>.5){o=vec4(0.);return;}vec3 n=normalize(vN),v=normalize(uA-vP);float key=max(0.,dot(n,normalize(vec3(.45,.80,.40*uL))));float k2=max(0.,dot(n,normalize(vec3(-.8,.1,.5))));"+
   "float q=vP.y*.36+vP.x*.03+rausch(vP*.22)*.8;float w=fwidth(q);float li=1.-smoothstep(.07,.07+max(w,.06),abs(fract(q)-.5));li*=1.-smoothstep(.35,.8,w);float kr=.6+.4*rausch(vP*1.3+3.);"+
   "float a=.012+.16*key*key+.03*k2+li*(.03+.30*key*key+.05*k2)*kr;float s=da*(1.-da)*4.;o=vec4(vec3(.24,.66,.86)*(a*da*(1.+1.6*ruf(vP))+(.03+li*.22)*s)*(1.-wg),1.);}";
  var vB=KOPF+WELLE+"in vec3 aP,aN,aQ;uniform vec2 uPx;out vec3 vP;out float vS,vQ,vD;void main(){vD=smoothstep(.02,.34,aQ.x);vec4 a=uV*vec4(aP,1.),b=uV*vec4(aP+aN*.05,1.);vec2 d=normalize(b.xy/b.z*a.z-a.xy+1e-6);a.xy+=vec2(-d.y,d.x)*aQ.z*max(aQ.x,-a.z*uPx.x);vP=aP;vS=aQ.y;vQ=aQ.z;gl_Position=uM*a;gl_Position.z-=uPx.y*gl_Position.w;}";
  var fB=KOPF+WELLE+"in vec3 vP;in float vS,vQ,vD;uniform float uArt,uBau;"+AUSG+
   "void main(){float w=front(vP),k=1.-vQ*vQ;if(uArt<.1){o=vec4(vec3(.42,.84,1.)*.34*k*bauen(vP,uBau)*(1.-smoothstep(6.,50.,w)),1.);return;}"+
   "float da=smoothstep(42.,92.,w)*smoothstep(-46.,-10.,vP.y)*vD*smoothstep(-22.,14.,dot(vP,normalize(uA)));if(da<=0.)discard;float ph=fract(vS/92.-uT*.95);float p=smoothstep(0.,.12,ph)*(1.-smoothstep(.12,.6,ph));vec3 c=vec3(.50,.07,.10)+vec3(1.,.30,.20)*p*1.15;o=vec4(c*k*da*uArt*(1.+2.*ruf(vP)),1.);}";
  /* flache Steinplatte, von der er abspringt; unter den Pfoten leuchtet der Druck */
  var vP_="uniform mat4 uV,uM;uniform vec4 uPl;uniform vec2 uF;out vec2 vQ;vec3 dy(vec3 p,float w){float s=sin(w),k=cos(w);return vec3(p.x*k+p.z*s,p.y,-p.x*s+p.z*k);}void main(){vec2 q=vec2((gl_VertexID&1)*2-1,(gl_VertexID>>1)*2-1)*vec2(190.,95.);vQ=q;vec3 p=dy(vec3(q.x,0.,q.y),uPl.w)+uPl.xyz;p.x-=uF.y;p=dy(p,uF.x);p.x+=uF.y;gl_Position=uM*uV*vec4(p,1.);}";
  var fP_="in vec2 vQ;uniform vec3 uD[4];uniform vec2 uZ;"+AUSG+"float rn(vec2 p){return sin(p.x*.05+p.y*.031)*2.2+sin(p.y*.083-p.x*.027)*1.6;}void main(){vec2 q=vQ;float d=-1e3;"+
   "d=max(d,dot(q,vec2(.06,.998))-50.);d=max(d,dot(q,vec2(.45,.893))-82.);d=max(d,dot(q,vec2(.99,.14))-126.);d=max(d,dot(q,vec2(.70,-.714))-118.);d=max(d,dot(q,vec2(.05,-.999))-54.);d=max(d,dot(q,vec2(-.40,-.917))-92.);d=max(d,dot(q,vec2(-.985,-.17))-140.);d=max(d,dot(q,vec2(-.62,.785))-108.);"+
   "if(d>1.5)discard;float w=fwidth(d),k=1.-smoothstep(.8*w,1.9*w,abs(d+w));float z=(q.y+rn(q))*.20,wz=fwidth(z),li=(1.-smoothstep(.06,.06+max(wz,.05),abs(fract(z)-.5)))*(1.-smoothstep(.35,.8,wz));float in_=smoothstep(0.,-70.,d);"+
   "float a=.035+li*(.10+.10*(1.-in_))+k*.30,dr=0.;for(int i=0;i<4;i++){vec2 e=(q-uD[i].xy)*vec2(1.,1.25);float r=length(e);dr+=uD[i].z*(exp(-r*r/170.)*.55+li*exp(-r*r/900.)*.9);}float r=length((q-vec2(-34.,0.))*vec2(1.,1.3))-uZ.y;dr+=step(0.,uZ.y)*exp(-r*r/90.)*exp(-uZ.y/75.)*.7;o=vec4(vec3(.24,.66,.86)*(a+dr)*uZ.x,1.);}";
  var vF=KOPF+"in vec3 aP,aQ;in vec3 aN;out vec2 vC;out float vA;void main(){vec4 a=uV*vec4(aP,1.);a.xy+=aN.xy*aQ.x;vC=aN.xy;vA=aQ.y;gl_Position=uM*a;gl_Position.z-=.004*gl_Position.w;}";
  var fF="in vec2 vC;in float vA;"+AUSG+"void main(){float d=length(vC);if(d>1.)discard;o=vec4(mix(vec3(.45,.85,1.),vec3(1.),exp(-d*d*14.))*(exp(-d*d*5.)-.0067)*vA,1.);}";
  var vX="out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,0.,1.);}";
  var fU="in vec2 u;uniform sampler2D uS;uniform vec2 uD;"+AUSG+"void main(){vec3 c=texture(uS,u).rgb*.227;c+=(texture(uS,u+uD*1.385).rgb+texture(uS,u-uD*1.385).rgb)*.3162;c+=(texture(uS,u+uD*3.231).rgb+texture(uS,u-uD*3.231).rgb)*.0703;o=vec4(c,1.);}";
  var fZ="in vec2 u;uniform sampler2D uS,uK,uL;uniform vec2 uM2;uniform float uH;"+AUSG+
   "float zu(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 q=(u-uM2)*vec2(uH,1.);float g=exp(-dot(q,q)*3.2);vec3 bg=mix(vec3(.004,.020,.030),vec3(.012,.082,.112),g);"+
   "vec3 c=texture(uS,u).rgb,b=texture(uK,u).rgb*.55+texture(uL,u).rgb*.75;c=bg*(1.-clamp(max(c.r,max(c.g,c.b)),0.,1.)*.5)+c+b;c=c/(1.+max(0.,max(c.r,max(c.g,c.b))-1.)*.6);o=vec4(c+(zu(gl_FragCoord.xy)-.5)/200.,1.);}";
  fL=fL.replace(/AUGE/g,"vec4(96.30,119.30,7.50,2.35)");
  var pA=prog(vA,fA),pL=prog(vL,fL),pH=prog(vH,fH),pS=prog(vS,fS),pB=prog(vB,fB),pP=prog(vP_,fP_),pF=prog(vF,fF),pU=prog(vX,fU),pZ=prog(vX,fZ);

  /* --- Bildspeicher --- */
  var W=0,Ho=0,guete=1,msF,msC,msD,T=[];
  function tex(w,h){var t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(p){gl.texParameteri(gl.TEXTURE_2D,p[0],p[1]);});
    gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t:t,f:f,w:w,h:h};}
  function groesse(){
    var cw=cv.clientWidth||innerWidth,ch=cv.clientHeight||innerHeight,dp=Math.min(window.devicePixelRatio||1,2)*guete;dp=Math.min(dp,Math.sqrt(2.4e6/(cw*ch)));
    var w=Math.max(2,Math.round(cw*dp)),h=Math.max(2,Math.round(ch*dp));if(w===W&&h===Ho)return;W=w;Ho=h;cv.width=w;cv.height=h;
    T.forEach(function(x){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f);});if(msF){gl.deleteFramebuffer(msF);gl.deleteRenderbuffer(msC);gl.deleteRenderbuffer(msD);}
    var n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));msF=gl.createFramebuffer();msC=gl.createRenderbuffer();msD=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,msF);
    gl.bindRenderbuffer(gl.RENDERBUFFER,msC);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,msC);
    gl.bindRenderbuffer(gl.RENDERBUFFER,msD);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,msD);
    var q=[Math.max(1,w>>2),Math.max(1,h>>2)],e=[Math.max(1,w>>4),Math.max(1,h>>4)];T=[tex(w,h),tex(q[0],q[1]),tex(q[0],q[1]),tex(e[0],e[1]),tex(e[0],e[1])];
  }

  /* --- Kamera: Sinnbild passt immer ueber den Schriftzug --- */
  var el=kurve([[0,.03],[T_AUF,.10],[T_AUF+1.4,.06],[LAENGE+1,.055]]),nah=kurve([[0,1.02],[T_AUF,1.02],[T_AUF+.40,.99],[T_BR-.50,.56],[T_BR-.22,.57],[T_BR+.60,.80],[T_BE-.45,.82],[T_BE+.75,.972],[LAENGE+1,.96]]);
  var nz=kurve([[0,0],[1.05,.05],[tA,.22,2.2],[tK-.02,1]]),fz=kurve([[0,0],[1.18,0],[tA,.16,1.6],[tK+.04,1]]);          // 0: nah am sich duckenden Loewen, 1: ganzes Bild
  function kamera(t){
    var s=W/Ho,schmal=weich(1.3,.6,s),fov=.46,oh=.585-.065*schmal,mitte=.605-.02*schmal;    // Hoehenanteil und Mitte des Sinnbilds im Bild
    var u=Math.max(0,t-T_AUF+.08),stoss=t<T_AUF+1.6?11*Math.exp(-5.2*u)*Math.sin(11*u):0;     // Aufprall drueckt alles kurz nach unten
    var na=nah(t)+.06*(1-schmal)*weich(.80,.58,nah(t)),hoehe=Math.max(306/oh,284/(.92*s)),d=hoehe/2/Math.tan(fov/2)*na*(1-(1-nz(t))*(.50-.46*schmal));
    HOCH=schmal;var a=winkel(t),e=el(t),ziel=[2-9*schmal,64+stoss+(95+50*(1-schmal))*Math.max(0,.985-na),0],auge=[ziel[0]+d*Math.sin(a)*Math.cos(e),ziel[1]+d*Math.sin(e),ziel[2]+d*Math.cos(a)*Math.cos(e)];
    var P=persp(fov,s,d*.35,d*2.2);P[9]=-(mitte*2-1);                  // Bildausschnitt nach oben schieben
    var V=blick(auge,ziel),q=(1-fz(t))*(-216-42*schmal),r=(1-fz(t))*(-30+22*schmal)+34*(1-schmal)*weich(tV,tA+.16,t)*(1-weich(tK-.30,tK+.25,t));auge=[auge[0]+V[0]*q+V[1]*r,auge[1]+V[4]*q+V[5]*r,auge[2]+V[8]*q+V[9]*r];V[12]-=q;V[13]-=r;
    return {V:V,P:P,A:auge,m:mitte,L:Math.cos(a),x:ziel[0]};
  }

  function nutze(p,k,t,w){gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uV,false,k.V);gl.uniformMatrix4fv(p.u.uM,false,k.P);if(p.u.uA)gl.uniform3fv(p.u.uA,k.A);if(p.u.uT)gl.uniform1f(p.u.uT,t);if(p.u.uW)gl.uniform1f(p.u.uW,w);if(p.u.uL)gl.uniform1f(p.u.uL,k.L);if(p.u.uR)gl.uniform4f(p.u.uR,t<T_BR?6:MAUL[0],t<T_BR?82:MAUL[1],t<T_BR?0:MAUL[2],(t<T_BR?(t-T_AUF)*250:(t-T_BR-.12)*300));}
  function mal(m){gl.bindVertexArray(m.v);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);}
  var mess=0,probe=0,dichte=1;
  function zeichne(t,dt){
    /* Bildqualitaet an schwache Tablets anpassen */
    if(dt>0&&t>.15&&t<T_BE){probe+=dt;mess++;if(mess===6){var mt=probe/6;if(mt>.055){guete=Math.max(.5,guete*.7);dichte=Math.max(.3,dichte*.5);}else if(mt>.030&&t<T_DREH){guete=Math.max(.5,guete*.8);dichte=Math.max(.3,dichte*.72);}mess=0;probe=0;}}
    groesse();var k0=kamera(t);haltung(t);
    var k=k0,w=pegel(t),bau=-75+215*weich(.0,.85,t),scan=-12+215*weich(.0,.75,t);
    var mu=[B.m0(t),B.m1(t),B.m2(t),B.m3(t)],GX=X0-40,he=1.18-.18*weich(tA+.05,tK+.1,t),g=B.gier(t),bz=B.z(t),vl=vorlauf(t);
    gl.bindFramebuffer(gl.FRAMEBUFFER,msF);gl.viewport(0,0,W,Ho);gl.clearColor(0,0,0,1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    function L(an){nutze(pL,k,t,w);gl.uniform1f(pL.u.uAn,an);gl.uniform4fv(pL.u.uB,KN);gl.uniform4f(pL.u.uMu,mu[0],mu[1],mu[2],mu[3]);gl.uniform1f(pL.u.uHe,he);gl.uniform4f(pL.u.uMi,B.f0(t),B.f1(t),B.f2(t),B.f3(t));gl.uniform4f(pL.u.uG,-g,bz,GX,hub(t));gl.uniform2f(pL.u.uF,vl,k.x);gl.uniform1f(pL.u.uScan,scan);mal(loewe);}
    function Hr(){                                    // Haare zuletzt: deckend, mit eigener Tiefe
      gl.disable(gl.BLEND);gl.depthMask(true);nutze(pA,k,t,w);gl.uniform4fv(pA.u.uB,KN);gl.uniform4f(pA.u.uMu,mu[0],mu[1],mu[2],mu[3]);gl.uniform1f(pA.u.uHe,he);gl.uniform4f(pA.u.uMi,B.f0(t),B.f1(t),B.f2(t),B.f3(t));gl.uniform3f(pA.u.uMd,MA[0],MA[1],MA[2]);gl.uniform3f(pA.u.uMp,MA[3],MA[4],MA[5]);gl.uniform1f(pA.u.uMf,MA[6]);gl.uniform4f(pA.u.uG,-g,bz,GX,hub(t));gl.uniform2f(pA.u.uF,vl,k.x);gl.uniform1f(pA.u.uScan,scan);
      var an=Math.max(.3,Math.min(1,dichte));gl.uniform1f(pA.u.uPxH,Math.tan(.23)*2/Ho);gl.uniform1f(pA.u.uBr,1/Math.sqrt(an));
      gl.uniform1f(pA.u.uFell,1);gl.bindVertexArray(fellV.v);gl.drawArrays(gl.TRIANGLES,0,Math.floor(fellN*an/3)*3);
      gl.uniform1f(pA.u.uFell,0);gl.bindVertexArray(maehneV.v);gl.drawElements(gl.TRIANGLES,Math.floor(maehneV.n*an/30)*30,gl.UNSIGNED_INT,0);gl.enable(gl.BLEND);}
    function H(an,innen){nutze(pH,k,t,w);gl.uniform1f(pH.u.uAn,an);gl.uniform1f(pH.u.uInnen,innen);mal(hirn);}
    function S(an){nutze(pS,k,t,w);gl.uniform1f(pS.u.uAn,an);gl.uniform1f(pS.u.uBau,bau);mal(stein);}
    function Bd(m,art,px){nutze(pB,k,t,w);gl.uniform1f(pB.u.uArt,art);if(pB.u.uBau)gl.uniform1f(pB.u.uBau,bau);gl.uniform2f(pB.u.uPx,px*Math.tan(.23)*2/Ho/2,.0012);mal(m);}
    function tiefe(f){gl.colorMask(false,false,false,false);gl.depthMask(true);gl.disable(gl.BLEND);f();gl.colorMask(true,true,true,true);gl.depthMask(false);gl.enable(gl.BLEND);}
    function Platte(){                                 // Druck wandert von den Vorder- auf die Hinterpfoten
      var hell=weich(0,.45,t)*(1-weich(tA+.10,tA+.55,t));if(hell<=0)return;gl.useProgram(pP.p);gl.uniformMatrix4fv(pP.u.uV,false,k.V);gl.uniformMatrix4fv(pP.u.uM,false,k.P);
      var cx=X0-40,vo=.35*(1-weich(tV-.10,tV,t))+.5*weich(.9,1.12,t)*(1-weich(tV-.05,tV,t)),hi=.35+.35*weich(.4,1.0,t)+.8*weich(tV-.05,tV+.06,t);hi*=1-weich(tA-.01,tA+.03,t);
      gl.uniform4f(pP.u.uPl,cx,bod,bz,-g);gl.uniform2f(pP.u.uF,vl,k.x);gl.uniform2f(pP.u.uZ,hell,t<tA-.03?-1:(t-tA+.03)*230);
      gl.uniform3fv(pP.u.uD,[VX-9-cx,13,vo,VX-21-cx,-13,vo,HX-7-cx,13,hi,HX-14-cx,-13,hi]);gl.bindVertexArray(leer);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    var nurStein=w<-88;
    /* 1. Ebene Stein: eigene Tiefe, damit Stein und Gehirn weich ineinander ueberblenden koennen */
    if(w<165){tiefe(function(){L(1);S(1);});S(0);Bd(kanten,0,1.5);if(nurStein){Platte();L(0);Hr();}}
    /* 2. Ebene Gehirn: Inneres und verdeckte Gefaesse, dann Huelle, Gefaesse, Loewe, Nervenimpulse */
    if(!nurStein){
      gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);tiefe(function(){L(1);});
      H(0,1);Bd(adern,.24,1.6);tiefe(function(){H(1,0);});H(0,0);Bd(adern,1,2.0);if(w<165)tiefe(function(){H(2,0);});L(0);funken(k,t,w);Hr();
    }
    /* 4. Leuchten */
    gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,msF);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T[0].f);gl.blitFramebuffer(0,0,W,Ho,0,0,W,Ho,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.bindVertexArray(leer);gl.useProgram(pU.p);
    [[0,1,1.6/W,1.2/Ho],[1,2,1/T[1].w,0],[2,1,0,1/T[1].h],[1,3,1.4/T[1].w,1.4/T[1].h],[3,4,1/T[3].w,0],[4,3,0,1/T[3].h]].forEach(function(q){var z=T[q[1]];gl.bindFramebuffer(gl.FRAMEBUFFER,z.f);gl.viewport(0,0,z.w,z.h);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T[q[0]].t);gl.uniform2f(pU.u.uD,q[2],q[3]);gl.drawArrays(gl.TRIANGLES,0,3);});
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,Ho);gl.useProgram(pZ.p);[[pZ.u.uS,0],[pZ.u.uK,1],[pZ.u.uL,3]].forEach(function(q,i){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,T[q[1]].t);gl.uniform1i(q[0],i);});
    gl.uniform2f(pZ.u.uM2,.5,k.m);gl.uniform1f(pZ.u.uH,W/Ho);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);
  }
  function funken(k,t,w){
    var n=wege(fu,t,w);if(!n)return;nutze(pF,k,t,w);gl.bindVertexArray(funkV);gl.bindBuffer(gl.ARRAY_BUFFER,funkB);gl.bufferSubData(gl.ARRAY_BUFFER,0,fu.subarray(0,n*8));gl.drawArrays(gl.TRIANGLES,0,n);
  }
  return {zeichne:zeichne};
}
/* Nervenimpulse laufen auf der Hirnoberflaeche von der Aufprallstelle weg */
var ANZAHL_FUNKEN=40*8;
function nervenwege(b){
  var n=b.n,nb=[],i,I=b.I,P=b.P,saat=4711;function zuf(){saat=(saat*16807)%2147483647;return saat/2147483647;}
  for(i=0;i<n;i++)nb.push([]);for(i=0;i<I.length;i+=3){nb[I[i]].push(I[i+1]);nb[I[i+1]].push(I[i+2]);nb[I[i+2]].push(I[i]);}
  var W=[];
  for(var v=0;v<900&&W.length<40;v++){
    var se=W.length%2?-1:1;                  // abwechselnd rechte und linke Hirnhaelfte
    var a=Math.floor(zuf()*n);if(P[a*3+1]<45||P[a*3+2]*se<-12||Math.hypot(P[a*3]-20,P[a*3+2]*se-10)>75)continue;
    var w=(zuf()-.5)*2.6+(P[a*3]>10?-.9:-2.2),r=[Math.cos(w),-.35-.6*zuf(),.5*se],l=[a],c=a,len=0,ok=true;
    while(len<120){var best=-9,e=-1;nb[c].forEach(function(q){if(l.indexOf(q)>=0)return;var x=P[q*3]-P[c*3],y=P[q*3+1]-P[c*3+1],z=P[q*3+2]-P[c*3+2],d=Math.hypot(x,y,z)||1,s=(x*r[0]+y*r[1]+z*r[2])/d+.25*se*b.N[q*3+2];if(s>best){best=s;e=q;}});
      if(e<0||best<-.4)break;len+=Math.hypot(P[e*3]-P[c*3],P[e*3+1]-P[c*3+1],P[e*3+2]-P[c*3+2]);l.push(e);c=e;}
    if(len<60)continue;
    /* gleichmaessig abtasten und glaetten */
    var q=l.map(function(j){return [P[j*3]+b.N[j*3]*.8,P[j*3+1]+b.N[j*3+1]*.8,P[j*3+2]+b.N[j*3+2]*.8];});
    for(var g=0;g<2;g++)for(i=1;i<q.length-1;i++)q[i]=q[i].map(function(x,j){return .5*x+.25*(q[i-1][j]+q[i+1][j]);});
    W.push({q:q,s:zuf()*1.1,v:.9+zuf()*.5});
  }
  return function(fu,t,w){
    var o=0,E=[-1,-1,1,-1,1,1,-1,-1,1,1,-1,1];
    W.forEach(function(f){var u=(t-T_DREH-.9-f.s)*f.v;if(u<0)return;u=u%1.45;
      for(var k=0;k<8;k++){var s=u-k*.022;if(s<0||s>1)continue;var x=s*(f.q.length-1),i=Math.min(f.q.length-2,Math.floor(x)),y=x-i,A=f.q[i],Z=f.q[i+1];
        var p=[A[0]+(Z[0]-A[0])*y,A[1]+(Z[1]-A[1])*y,A[2]+(Z[2]-A[2])*y];if(w-p[1]<62)continue;
        var h=(k?.5*(1-k/8):1)*weich(0,.08,s)*(1-weich(.86,1,s)),gr=k?2.4-k*.16:4.6;
        for(var c=0;c<6;c++){fu[o*8]=p[0];fu[o*8+1]=p[1];fu[o*8+2]=p[2];fu[o*8+3]=gr;fu[o*8+4]=h;fu[o*8+5]=0;fu[o*8+6]=E[c*2];fu[o*8+7]=E[c*2+1];o++;}}});
    return o;};
}


/* ---------- Schriftzug: schreibt sich Zug um Zug, an der Spitze laeuft ein Lichtpunkt ---------- */
var lagen=[].map.call(marke.querySelectorAll("g"),function(g){return [].slice.call(g.children);}),stift=marke.querySelector(".le-spitze"),zwei=marke.querySelector(".le-zwei");
var lang=lagen[lagen.length-1].map(function(p){return p.getTotalLength();}),platz=lang.map(function(l){return Math.max(l,26)+(l<2?18:34);}),summe=platz.reduce(function(a,b){return a+b;},0),fertig=-1;
lagen.forEach(function(g){g.forEach(function(p,i){p.style.strokeDasharray=lang[i]+" "+(lang[i]+50);});});
function name(t){
  var u=Math.max(0,Math.min(1,(t-T_NAME)/T_SCHR)),p=.45*u+.55*u*u*(3-2*u),s=p*summe,i,q,sp=null;zwei.style.opacity=weich(T_NAME+T_SCHR-.15,T_NAME+T_SCHR+.45,t);
  if(p===fertig)return;fertig=p;
  for(i=0;i<lang.length;i++){q=Math.max(0,Math.min(1,s/(platz[i]-(lang[i]<2?18:34))));if(s>0&&s<platz[i])sp=lagen[lagen.length-1][i].getPointAtLength(q*lang[i]);
    lagen.forEach(function(g){g[i].style.visibility=q>0?"visible":"hidden";g[i].style.strokeDashoffset=lang[i]*(1-q);});s-=platz[i];}
  stift.style.opacity=sp&&u<1?.95:0;if(sp){stift.setAttribute("cx",sp.x);stift.setAttribute("cy",sp.y);}
}


/* ---------- Ablauf ---------- */
var t0 = 0, zeit = 0, letzte = 0, nachspiel = 0, ohneFilm = false, gemalt = '';
function schleife(ms) {
  if (!letzte) { letzte = ms; cv.style.opacity = '1'; }
  var echt = (ms - letzte) / 1000, dt = Math.min(.1, echt);
  letzte = ms;
  if (!ruhig) zeit += dt; else { t0 += dt; zeit = LAENGE - .2; }
  /* weniger Bewegung: Standbild nur einmal (und nach dem Drehen des Geraets) zeichnen, damit der Aufbau der App nicht gebremst wird */
  var mass = innerWidth + 'x' + innerHeight;
  if (!ruhig || mass !== gemalt) { G.zeichne(zeit, dt); name(zeit); gemalt = mass; }
  if (ruhig ? t0 > .5 : zeit > T_APP) appStarten();
  if (ruhig ? t0 > 4.5 : zeit > LAENGE) { nachspiel += echt; if (organFertig || nachspiel > WARTEN) { ende(); } }
  raf = requestAnimationFrame(schleife);
}
/* Ohne WebGL2 oder bei Ladefehlern: nur der Name, die App baut gleich auf */
function nurName() {
  if (vorbei || ohneFilm) return;
  ohneFilm = true;
  huelle.classList.add('le-nurname');
  appStarten();
  var a = 0;
  (function f(ms) { a = a || ms || 0; name(ruhig ? 99 : T_NAME + (ms ? (ms - a) / 1000 : 0)); if (!vorbei) raf = requestAnimationFrame(f); })();
  uhren.push(setTimeout(ende, 3500));
}
/* Notbremse: Der Startbildschirm darf die App nie blockieren. Sind die Daten nach 6 s nicht da, kommt nur der Name;
   ist ein Geraet sehr langsam, springt der Film nach 12 s zum Schriftzug; nach 22 s ist in jedem Fall Schluss. */
uhren.push(setTimeout(function () { if (!G) nurName(); }, 6000));
uhren.push(setTimeout(function () { if (zeit < T_NAME) zeit = T_NAME; }, 12000));
uhren.push(setTimeout(ende, 22000));
if (!window.DecompressionStream || !(gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }))) { nurName(); return; }
holen().then(laden).then(function (d) { if (vorbei || ohneFilm) return; G = grafik(d); huelle.setAttribute('data-bereit', '1'); raf = requestAnimationFrame(schleife); }).catch(function (e) { console.warn(e); nurName(); });
})();
