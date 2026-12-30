/* ==========================================================================
   Parkinson (Organ-Modul, #gehirn/parkinson): Gehirn, Nervenzellen und Mensch als verbundene Grafiken (SVG)
   Aus Joerns Datei parkinson-modell.html (Version 2.1). Rechnung, Zeichnungen und Bedienung wie dort; angepasst:
   IDs mit Praefix pk-, Texte in parkinson-daten.js, Renderschleife des Rahmens statt requestAnimationFrame,
   fester Ablauf statt Math.random, Schaufelrad mit geraden Schaufeln (wie beim Neuron), Gestaltung im Stil der App (parkinson.css, Grafiken auf hellem Grund).
   Kein 3D-Bild: Szene und Kamera des Rahmens bleiben unbenutzt.
   ========================================================================== */
(function () {
'use strict';
var MARKUP = `<div id="pk">
<header>
  <h1>Parkinson verstehen</h1>
  <p class="sub">Vom Dopaminmangel im Gehirn über die Nervenzelle bis zum Menschen – stelle selbst ein und beobachte.</p>
  <div class="ctrls">
    <button class="btn" id="pk-btnPause" aria-pressed="false">Pause</button>
    <button class="btn" id="pk-btnSlow" aria-pressed="false">Zeitlupe</button>
    <button class="btn primary" id="pk-btnNormal">Gesund zeigen</button>
  </div>
</header>
<main>
  <section id="pk-stage" data-big="" aria-label="Grafiken">
    <div class="card gk mini" id="pk-cHirn" data-k="hirn">
      <div class="gh"><h2>1 · Gehirn</h2>
        <div class="seg nurgross" id="pk-hirnSeg" role="group" aria-label="Rechtes Bild"><button data-v="seite">Seitenschnitt</button><button data-v="mittel">Lupe: Mittelhirn</button><button data-v="kreis">Schaltkreis</button></div>
        <button class="btn gross">Groß</button></div>
      <div class="bild" id="pk-hirnBild"><div class="pane" id="pk-pCor"></div><div class="pane" id="pk-pRe"></div><div class="blase" id="pk-bHirn" hidden></div></div>
      <div class="unter nurgross" id="pk-hirnLeg"></div>
          </div>
    <div class="card gk mini" id="pk-cNeuron" data-k="neuron">
      <div class="gh"><h2>2 · Nervenzellen</h2>
        <div class="seg nurgross" id="pk-neuSeg" role="group" aria-label="Lupe"><button data-v="">Ganze Kette</button><button data-v="loop">Schleife</button><button data-v="zelle">Nigra-Zelle</button><button data-v="dopa">Dopamin-Synapse</button><button data-v="node">Axon</button><button data-v="ach">Endplatte</button></div>
        <button class="btn gross">Groß</button></div>
      <div class="bild" id="pk-neuBild"><div class="pane" id="pk-pKette"></div><div class="pane lupe" id="pk-pLupe" hidden></div></div>
      <div id="pk-kErkl" class="nurgross" hidden><button class="btn" id="pk-btnSchritt" aria-pressed="false">Schritt für Schritt</button><button class="btn primary" id="pk-btnWeiter" hidden>Weiter ▸</button><p id="pk-kText"></p></div>
      <div class="unter nurgross" id="pk-neuUnter"><div class="phases" id="pk-phases"></div><div class="unter" id="pk-lupeLeg"></div></div>
    </div>
    <div class="card gk mini" id="pk-cKoerper" data-k="koerper">
      <div class="gh"><h2>3 · Mensch</h2>
        <div class="seg nichtklein" id="pk-aktSeg" role="group" aria-label="Was der Mensch tut"><button data-v="gehen">Gehen</button><button data-v="ruhe">Ruhe</button><button data-v="greifen">Greifen</button></div>
        <button class="btn gross">Groß</button></div>
      <div class="bild"><div class="pane" id="pk-pMensch"></div><div class="blase" id="pk-bMensch" hidden></div></div>
      <div class="unter nurgross" id="pk-menschLeg"></div>
          </div>
  </section>
  <section class="card" id="pk-panel" aria-label="Bedienfeld">
    <div id="pk-fest">
      <div class="artname"><b id="pk-artName"></b><button class="btn" id="pk-btnVerlauf">Verlauf abspielen</button></div>
      <div class="sl"><label for="pk-nigra">Substantia nigra</label><span class="val" id="pk-nigraV"></span><input type="range" id="pk-nigra" min="0" max="100" step="5" value="100" aria-describedby="pk-hinweis"></div>
      <div class="sl"><label for="pk-dopa">Dopamin im Striatum</label><span class="val" id="pk-dopaV"></span><input type="range" id="pk-dopa" min="0" max="140" step="2" value="100" aria-describedby="pk-hinweis"></div>
      <div class="sl"><span class="lb">Wirkung am Rezeptor</span><span class="val" id="pk-wirkV"></span><div class="skala" aria-hidden="true"><i id="pk-wirkI"></i></div><div class="skt"><span>zu wenig</span><span>passend</span><span>zu viel</span></div></div>
      <p id="pk-hinweis" aria-live="polite"></p>
    </div>
    <div class="tabs" role="tablist">
      <button class="tab" role="tab" data-tab="arten" aria-selected="true">Arten</button>
      <button class="tab" role="tab" data-tab="medis" aria-selected="false">Medikamente</button>
      <button class="tab" role="tab" data-tab="symp" aria-selected="false">Symptome</button>
      <button class="tab" role="tab" data-tab="karten" aria-selected="false">Karten</button>
      <button class="tab" role="tab" data-tab="ueben" aria-selected="false">Üben</button>
    </div>
    <div class="tabbody" role="tabpanel" id="pk-tab-arten"></div>
    <div class="tabbody" role="tabpanel" id="pk-tab-medis" hidden></div>
    <div class="tabbody" role="tabpanel" id="pk-tab-symp" hidden></div>
    <div class="tabbody" role="tabpanel" id="pk-tab-karten" hidden></div>
    <div class="tabbody" role="tabpanel" id="pk-tab-ueben" hidden></div>
  </section>
</main>
</div>`;
var organ = { renderer: {}, aufbauen: aufbauen };

function aufbauen(umg) {
umg.bereich.innerHTML = MARKUP;
const { W0, ARTEN, AG, SYM, SG, KLASSE, KFARB, MEDS, KARTEN, GLOSSAR, VERST, PFLEGE, SCH, REG } = Kern.Formen.parkinson;
/* =====================================================================
   1. Helfer
   ===================================================================== */
const NS='http://www.w3.org/2000/svg';
const $=id=>document.getElementById('pk-'+id);
function sv(tag,a,p){const e=document.createElementNS(NS,tag);if(a){for(const k in a)e.setAttribute(k,a[k]);}if(p)p.appendChild(e);return e;}
function st(a,txt,p){const e=sv('text',a,p);e.textContent=txt;return e;}
function h(tag,a,txt,p){const e=document.createElement(tag);if(a){for(const k in a){if(k==='cls')e.className=a[k];else e.setAttribute(k,a[k]);}}if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const clamp=(v,a,b)=>v<a?a:(v>b?b:v);
const c01=v=>clamp(v,0,1);
const ease=t=>{t=c01(t);return t*t*(3-2*t);};
const frac=x=>x-Math.floor(x);
const lerp=(a,b,t)=>a+(b-a)*t;
function mix(c1,c2,t){t=c01(t);return 'rgb('+Math.round(lerp(c1[0],c2[0],t))+','+Math.round(lerp(c1[1],c2[1],t))+','+Math.round(lerp(c1[2],c2[2],t))+')';}
function setA(e,k,v){const key='_c_'+k;if(e[key]!==v){e.setAttribute(k,v);e[key]=v;}}
function setT(e,v){if(e._t!==v){e.textContent=v;e._t=v;}}
function tr(e,x,y,extra){setA(e,'transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+')'+(extra||''));}
function mkPath(pts){const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return{pts:pts,cum:cum,len:cum[cum.length-1]};}
function along(P,p){const d=c01(p)*P.len;let i=1;while(i<P.cum.length-1&&P.cum[i]<d)i++;const seg=(P.cum[i]-P.cum[i-1])||1;const t=(d-P.cum[i-1])/seg;return[lerp(P.pts[i-1][0],P.pts[i][0],t),lerp(P.pts[i-1][1],P.pts[i][1],t)];}
function rng(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};}
const zufall=rng(7);   /* statt Math.random: gleicher Ablauf bei jedem Start (Bildvergleich) */
function kurve(pts,zu){const n=pts.length;let d='M'+pts[0][0].toFixed(1)+' '+pts[0][1].toFixed(1);const g=i=>zu?pts[(i+n)%n]:pts[clamp(i,0,n-1)];
  for(let i=0;i<(zu?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2);
    d+='C'+(b[0]+(c[0]-a[0])/6).toFixed(1)+' '+(b[1]+(c[1]-a[1])/6).toFixed(1)+' '+(c[0]-(e[0]-b[0])/6).toFixed(1)+' '+(c[1]-(e[1]-b[1])/6).toFixed(1)+' '+c[0].toFixed(1)+' '+c[1].toFixed(1);}
  return d+(zu?'Z':'');}
const INK='#22303a',MUT='#5b6a74',LIN='#7a8a94',OUT='#b8946a',FILL='#f6e7cf';
const reduce=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* =====================================================================
   2. Zustand und Krankheitsmodell
   ===================================================================== */
const S={art:'gesund',n:100,off:0,ld:0,zeit:1,ag:false,mao:false,comt:false,ama:false,ach:false,haldol:false,mcp:false,akt:'gehen',paused:false,slow:false,big:'',hirn:'seite',lupe:'',schritt:false,symOffen:null};
/* Kopplung Nigra -> Dopamin: lange ausgeglichen, dann steiler Abfall */
const KOP=[[0,3],[20,24],[35,46],[50,70],[70,88],[100,100]];
function dopaVonNigra(n){for(let i=1;i<KOP.length;i++)if(n<=KOP[i][0]){const a=KOP[i-1],b=KOP[i];return lerp(a[1],b[1],(n-a[0])/(b[0]-a[0]))/100;}return 1;}
let R={};
function defizit(w){return c01((.72-w)/.62);}
function rechne(){
  const A=AG[S.art],n=S.n/100,rec=A.rec||1,W={};for(const k in W0)W[k]=W0[k];if(A.w)for(const k in A.w)W[k]=A.w[k];
  const nat=dopaVonNigra(S.n);
  let zf=[.35,1,lerp(.25,.8,n),.05][S.zeit];if(S.comt&&S.zeit===2)zf=Math.min(1,zf+.35);if(S.comt&&S.zeit===3)zf=.2;
  const ld=[0,.24,.42,.68][S.ld]*zf*(S.comt?1.12:1);
  const mao=S.mao?.05+.08*(nat+ld):0;
  const D=clamp(nat+S.off+ld+mao,0,1.4);
  const block=Math.max(S.haldol?.72:0,S.mcp?.5:0);
  const ag=S.ag?.27:0;
  const w=(D+ag)*(1-block)*rec;
  const w0=clamp(nat+S.off,0,1.4)*(1-block)*rec;
  const M=Math.max(defizit(w),A.bahn||0),M0=Math.max(M,defizit(w0));
  const L=A.lewy?1-n:0,fx=A.fix||{},f=k=>fx[k]||0;
  const s={};
  s.brady=M*W.brady;s.rigor=M*W.rigor;
  s.tremor=Math.max(A.monoT?A.monoT*(1-.4*c01((D-nat)*2+ag*2)):0,Math.max(M,.42*M0)*W.tremor)*(S.ach?.45:1);
  s.mimik=M*W.gesicht;s.stimme=Math.max(f('stimme'),M*.85*W.gesicht);s.schluck=Math.max(f('schluck'),c01((M-.35)/.65)*W.gesicht);
  s.haltung=Math.max(0,M*W.haltung);s.schrift=M*W.arm*W.brady;s.gang=M*W.gang;s.freezing=c01((M-.55)/.4)*Math.min(1,W.gang);
  s.ataxie=f('ataxie');s.apraxie=f('apraxie');s.blick=f('blick');
  s.riech=Math.max(f('riech'),c01(L*2));s.rem=Math.max(f('rem'),c01(L*1.7));s.depr=Math.max(f('depr'),c01(L*1.1-.1));
  s.demenz=Math.max(f('demenz'),c01((L-.78)*3.5));s.salben=c01(L*1.4-.6);
  s.ortho=c01(Math.max(f('ortho'),c01((L-.55)*1.4))+(A.id!=='gesund'&&(S.ld||S.ag)?.22:0));
  s.obst=c01(Math.max(f('obst'),c01(L*1.6))+(S.ach?.35:0));s.blase=Math.max(f('blase'),c01((L-.5)*1.3));s.schmerz=s.rigor*.6;
  const viel=c01((w-1.12)/.3);
  const dysB=(A.lewy&&A.id!=='gesund'&&S.n<=50);
  s.dysk=dysB?c01((w-.93+(A.dyskplus||0)*(S.ld?1:0))/.32)*(S.ama?.35:1):0;
  s.halluz=c01(Math.max(f('halluz')*(S.haldol?.8:1),viel*.9)+(S.ag&&(A.id==='dlb'||L>.7)?.3:0)+(S.ach&&(L>.6||f('demenz')>.3)?.4:0)+(S.ama&&L>.75?.2:0));
  s.uebel=(S.ld?.12+.1*S.ld:0)+(S.ag?.3:0);if(S.mcp)s.uebel*=.3;s.uebel=c01(s.uebel);
  s.impuls=S.ag?.45:0;
  for(const k in s)s[k]=c01(s[k]);
  R={n:n,nat:nat,D:D,w:w,M:M,M0:M0,block:block,ag:ag,ld:ld,s:s,A:A,rec:rec,asym:A.asym||0,armSwing:M*W.arm};
}
function stufe(v){return v<.12?'':(v<.38?'leicht':(v<.7?'mittel':'stark'));}
function nigraWort(n){return n>=95?'vollständig':n>=75?'etwas weniger':n>=55?'deutlich weniger':n>=25?'stark geschrumpft':n>0?'nur noch Reste':'keine Zellen mehr';}
function dopaWort(d){return d>1.15?'viel zu viel':d>1.03?'mehr als normal':d>=.86?'normal':d>=.66?'etwas zu wenig':d>=.4?'zu wenig':d>=.15?'sehr wenig':'fast keines';}
function wirkWort(w){return w>1.12?'zu stark':w>=.68?'ausreichend':w>=.45?'zu schwach':w>=.2?'sehr schwach':'fast keine';}
function hinweis(){
  const A=R.A;
  if(A.bahn&&R.w>=.5&&!R.block)return 'Das Hauptproblem sind geschädigte Bahnen oder Kerne hinter dem Striatum, nicht der Dopaminmangel.';
  if(R.block&&R.D>.6)return 'Dopamin ist da, aber die Rezeptoren sind besetzt.';
  if(R.rec<.6&&R.D>.75)return 'Dopamin ist da, aber die Empfängerzellen oder Leitungen sind geschädigt.';
  if(R.rec<.6&&R.w<.72&&S.n<80&&S.off<.06)return 'Dopamin fehlt, und auch die Empfängerzellen sind geschädigt.';
  if(S.off>.06)return 'So viel Dopamin stellen diese Zellen nicht selbst her: Das geht nur mit Hilfe von außen, z. B. Medikamenten.';
  if(S.off<-.06)return 'Dopamin von Hand gesenkt: weniger, als diese Zellen herstellen könnten.';
  if(A.lewy&&S.n<95&&S.n>=50&&R.M<.06)return 'Die übrigen Zellen gleichen den Verlust noch aus.';
  if(S.ld&&S.zeit===3)return 'Die letzte Gabe ist zu lange her: OFF-Phase.';
  if(S.n<50&&!S.ld&&!S.ag)return 'Der Ausgleich reicht nicht mehr.';
  return '';
}
/* =====================================================================
   3. Grafik 1: Gehirn
   ===================================================================== */
const HI={};
const HC={mark:'#f7f0e3',stamm:'#efdfc1',khR:'#c39a88',khM:'#f3e4d3',Ventrikel:'#b4cddd',Thalamus:'#93bd8b',Nucleus_caudatus:'#b39bd3',Putamen:'#e9a469',Globus_pallidus:'#f3d08c',Balken:'#fffdf7',Hippocampus:'#ddb3c4',Substantia_nigra:'#2b1a16'};
function farbe(n){const b=n.replace(/_(R|L)$/,'');return HC[b];}
function paneSvg(p,vb,vbMini,label){const a=sv('svg',{class:'stat',viewBox:vb,role:'img','aria-label':label},p),b=sv('svg',{class:'dyn',viewBox:vb,'aria-hidden':'true'},p);a._vb=b._vb=vb;a._vm=b._vm=vbMini;return[a,b];}
function hinw(p,x,y,anc,px,py,t,fs,key){const g=sv('g',{class:'lab'},p);sv('line',{x1:x+(anc==='end'?3:anc==='start'?-3:0),y1:anc==='middle'?(py<y?y-13:y+4):y-4,x2:px,y2:py,stroke:LIN,'stroke-width':.9},g);const e=st({x:x,y:y,'text-anchor':anc,'font-size':fs||12,fill:INK},t,g);
  if(key){g.setAttribute('style','cursor:pointer');sv('rect',{x:anc==='end'?x-90:anc==='middle'?x-45:x,y:y-18,width:90,height:26,fill:'transparent'},g);tipp(g,key);}return e;}
function tipp(e,key){e.setAttribute('role','button');e.setAttribute('tabindex','0');e.setAttribute('aria-label',REG[key][0]);
  const f=ev=>{if(S.big!=='hirn')return;ev.stopPropagation();zeigReg(key);};e.addEventListener('click',f);e.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();f(ev);}});}
function zeigReg(key){const b=$('bHirn');b.textContent='';b.className='blase re';const z=h('button',{cls:'zu','aria-label':'Schließen'},'✕',b);z.addEventListener('click',ev=>{ev.stopPropagation();b.hidden=true;});
  const r=REG[key];h('h3',null,r[0],b);h('p',null,r[1],b);h('p',null,r[2],b);b.hidden=false;b.scrollTop=0;}
function schraff(svg,id,col){const d=sv('defs',{},svg),p=sv('pattern',{id:id,width:5,height:5,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},d);sv('line',{x1:0,y1:0,x2:0,y2:5,stroke:col,'stroke-width':2.6},p);}
function buildHirn(){
  const [a,b]=paneSvg($('pCor'),'-132 8 552 262','4 24 289 226','Gehirn im Querschnitt von vorn');HI.cs=a;HI.cd=b;
  schraff(a,'hs1','#a3271c');
  const lay=(svg,D,names)=>{const o={};names.forEach(n=>{if(!D[n])return;o[n]=sv('path',{d:D[n],fill:n==='gewebe'?'#cfae9f':farbe(n),stroke:'#8f6f61','stroke-width':n==='gewebe'?.9:.55,'fill-rule':'evenodd'},svg);});return o;};
  const C=SCH.cor;HI.c=lay(a,C,Object.keys(C));
  ['Substantia_nigra_R','Substantia_nigra_L'].forEach(n=>{HI.c[n].setAttribute('stroke','#5a4038');tipp(HI.c[n],'nigra');});
  ['Putamen_R','Putamen_L','Nucleus_caudatus_R','Nucleus_caudatus_L'].forEach(n=>tipp(HI.c[n],'striatum'));
  ['Thalamus_R','Thalamus_L'].forEach(n=>tipp(HI.c[n],'thalamus'));['Globus_pallidus_R','Globus_pallidus_L'].forEach(n=>tipp(HI.c[n],'pallidum'));
  HI.stn=[128,168].map(x=>{const e=sv('ellipse',{cx:x,cy:147.5,rx:6,ry:2.6,transform:'rotate('+(x<148?24:-24)+' '+x+' 147.5)',fill:'#d98f8f',stroke:'#8f6f61','stroke-width':.55},a);tipp(e,'stn');return e;});
  // betroffene Bereiche
  const z=HI.zc={};const hz=(k,d)=>{z[k]=z[k]||[];z[k].push(sv('path',{d:d,fill:'url(#hs1)','fill-rule':'evenodd',opacity:0,'pointer-events':'none'},a));};
  ['R','L'].forEach(q=>{hz('putamen',C['Putamen_'+q]);hz('pallidum',C['Globus_pallidus_'+q]);});
  hz('stn','M120 143h16v9h-16zM160 143h16v9h-16z');hz('rinde',C.gewebe);
  hz('mittelhirn','M124 148 C140 144 156 144 172 148 L176 172 C160 180 136 180 120 172Z');
  const lk=sv('clipPath',{id:'lk'},a);sv('rect',{x:196,y:20,width:100,height:120},lk);
  const e=sv('path',{d:C.gewebe,fill:'url(#hs1)','fill-rule':'evenodd','clip-path':'url(#lk)',opacity:0,'pointer-events':'none'},a);z.rindelinks=[e];
  z.mark=[[60,92],[78,78],[52,112],[100,70],[118,84],[232,84],[214,74],[246,108],[190,80],[238,122],[98,120],[199,134]].map((p,i)=>sv('ellipse',{cx:p[0],cy:p[1],rx:3+i%3,ry:2.4+i%2,fill:'#6d4a42',opacity:0,'pointer-events':'none'},a));
  z.putamenblock=[[98,122],[104,134],[94,134],[198,122],[192,134],[202,134]].map(p=>sv('path',{d:'M'+(p[0]-3)+' '+(p[1]-3)+'l6 6m0-6l-6 6',stroke:'#22303a','stroke-width':1.8,opacity:0,'pointer-events':'none'},a));
  z.ventrikel=[sv('path',{d:'M146 106 C128 92 104 94 104 104 C108 116 134 112 140 128 C142 150 146 154 148 160 C150 154 154 150 156 128 C162 112 188 116 192 104 C192 94 168 92 150 106Z',fill:'#8fb6cf',stroke:'#4f7d99','stroke-width':1,opacity:0,'pointer-events':'none'},a)];
  hinw(a,0,40,'end',52,62,'Hirnrinde',15,'rinde');hinw(a,0,88,'end',112,104,'Nucleus caudatus',15,'striatum');hinw(a,0,124,'end',90,128,'Putamen',15,'striatum');hinw(a,0,166,'end',112,138,'Pallidum',15,'pallidum');
  hinw(a,300,88,'start',176,126,'Thalamus',15,'thalamus');hinw(a,300,146,'start',174,148,'Nucleus',15,'stn');st({class:'lab',x:300,y:163,'font-size':15,fill:INK},'subthalamicus',a);hinw(a,300,212,'start',168,160,'Substantia nigra',15,'nigra');
  st({x:20,y:246,'font-size':12,fill:MUT,class:'lab'},'rechts',a);st({x:276,y:246,'text-anchor':'end','font-size':12,fill:MUT,class:'lab'},'links',a);
  // Dopamin-Punkte Nigra -> Striatum
  HI.wege=[mkPath([[133,157],[122,150],[113,146],[104,136],[98,126]]),mkPath([[163,157],[174,150],[183,146],[192,136],[198,126]]),mkPath([[133,157],[124,148],[114,128],[118,106]]),mkPath([[163,157],[172,148],[182,128],[178,106]])];
  HI.wege.forEach(w=>sv('path',{d:kurve(w.pts),fill:'none',stroke:'#d9871f','stroke-width':1,'stroke-dasharray':'2 2',opacity:.7},b));
  HI.dots=[];for(let i=0;i<28;i++)HI.dots.push(sv('circle',{r:2.1,fill:'#f39a1f',stroke:'#7a4300','stroke-width':.5,opacity:0},b));
  HI.ring=['M132.5 158','M163.5 158'].map((d,i)=>sv('ellipse',{cx:i?163.5:132.5,cy:158,rx:10,ry:7.5,fill:'none',stroke:'#c0392b','stroke-width':1.3},b));
  // rechte Seite: drei Ansichten
  const P=$('pRe');HI.re={};
  ['seite','mittel','kreis'].forEach(k=>{HI.re[k]=h('div',{cls:'pane'},null,P);HI.re[k].style.cssText='position:absolute;inset:0';});
  const [s1,s2]=paneSvg(HI.re.seite,'6 -14 356 318','12 6 346 302','Gehirn im Seitenschnitt');HI.ss=s1;HI.sd=s2;const G=SCH.sag;schraff(s1,'hs2','#a3271c');
  HI.g=lay(s1,G,Object.keys(G));tipp(HI.g.khR,'kleinhirn');tipp(HI.g.khM,'kleinhirn');tipp(HI.g.Substantia_nigra_R,'nigra');tipp(HI.g.Thalamus_R,'thalamus');tipp(HI.g.Nucleus_caudatus_R,'striatum');
  const y=HI.zs={};const zz=(k,t,at)=>{at.opacity=0;at['pointer-events']='none';if(!at.fill)at.fill='url(#hs2)';y[k]=y[k]||[];y[k].push(sv(t,at,s1));};
  zz('kleinhirn','path',{d:G.khR,'fill-rule':'evenodd'});zz('kleinhirn','path',{d:G.khM,'fill-rule':'evenodd'});zz('rinde','path',{d:G.gewebe,'fill-rule':'evenodd'});
  const vk=sv('clipPath',{id:'vk'},s1);sv('rect',{x:10,y:10,width:110,height:160},vk);zz('rindevorn','path',{d:G.gewebe,'fill-rule':'evenodd','clip-path':'url(#vk)'});
  zz('bruecke','ellipse',{cx:209,cy:205,rx:19,ry:25});zz('lc','circle',{cx:230,cy:190,r:4,fill:'#a3271c'});zz('vagus','circle',{cx:229,cy:240,r:4,fill:'#a3271c'});zz('riech','rect',{x:40,y:167,width:50,height:12,rx:6});
  zz('mittelhirn','ellipse',{cx:206,cy:157,rx:24,ry:15});
  [['mittelhirn','ellipse',{cx:212,cy:157,rx:18,ry:14}],['bruecke','ellipse',{cx:209,cy:205,rx:20,ry:26}],['vagus','circle',{cx:229,cy:240,r:11}],['riech','rect',{x:36,y:160,width:58,height:26}]].forEach(q=>{q[2].fill='transparent';tipp(sv(q[1],q[2],s1),q[0]);});
  hinw(s1,200,4,'middle',210,24,'Motorische Hirnrinde',14,'rinde');hinw(s1,30,206,'start',50,178,'Riechbahn',14,'riech');hinw(s1,164,224,'end',191,160,'Substantia nigra',14,'nigra');hinw(s1,164,250,'end',200,214,'Brücke',14,'bruecke');hinw(s1,304,270,'middle',298,228,'Kleinhirn',14,'kleinhirn');hinw(s1,180,290,'end',228,242,'Vaguskern',14,'vagus');
  st({x:14,y:20,'font-size':12,fill:MUT,class:'lab'},'Stirn',s1);
  sv('circle',{cx:192,cy:155,r:9,fill:'none',stroke:'#c0392b','stroke-width':1.6},s2);
  buildMittel();buildKreis();
  const lg=$('hirnLeg');const it=(f,t)=>{const s=h('span',null,null,lg),v=sv('svg',{width:18,height:12,viewBox:'0 0 18 12','aria-hidden':'true'},s);f(v);h('span',null,t,s);};
  it(v=>sv('circle',{cx:9,cy:6,r:4,fill:'#f39a1f',stroke:'#7a4300'},v),'Dopamin');it(v=>{schraff(v,'hs3','#a3271c');sv('rect',{width:18,height:12,fill:'url(#hs3)',stroke:'#a3271c'},v);},'geschädigter Bereich');it(v=>sv('ellipse',{cx:9,cy:6,rx:7,ry:5,fill:'none',stroke:'#c0392b','stroke-width':1.5},v),'Substantia nigra');h('span',null,'Bereich antippen: Erklärung',lg);
}
function buildMittel(){
  const [a,b]=paneSvg(HI.re.mittel,'0 0 360 262','36 20 288 210','Mittelhirn im Querschnitt');const o='M180 34 C202 22 222 32 232 46 C262 54 284 78 290 104 C318 124 330 160 312 190 C296 214 262 222 240 208 C222 198 206 184 180 182 C154 184 138 198 120 208 C98 222 64 214 48 190 C30 160 42 124 70 104 C76 78 98 54 128 46 C138 32 158 22 180 34Z';
  sv('path',{d:o,fill:'#efdfc1',stroke:'#8f6f61','stroke-width':1.6},a);
  const bl='M196 166 C226 168 262 146 284 108 C298 120 298 142 282 160 C260 182 222 188 198 178Z';
  const g=[1,-1].map(s=>sv('g',s<0?{transform:'translate(360 0) scale(-1 1)'}:{},a));
  HI.band=g.map(q=>{sv('path',{d:'M206 186 C240 190 276 178 296 152 C306 160 312 176 304 188 C290 206 262 214 244 202 C230 194 218 190 206 186Z',fill:'#f8f1e2',stroke:'#c9ae8d','stroke-width':.8},q);sv('path',{d:bl,fill:'#e6d2b0',stroke:'#5a4038','stroke-width':1.1,'stroke-dasharray':'4 3'},q);return sv('path',{d:bl,fill:'#2b1a16'},q);});
  const r=rng(41);HI.mz=g.map(q=>{const l=[];let k=0;while(l.length<34&&k++<900){const t=r(),u=r();const x=lerp(202,288,t),yt=t<.6?lerp(168,150,t/.6):lerp(150,112,(t-.6)/.4),yb=t<.55?lerp(180,178,t/.55):lerp(178,138,(t-.55)/.45);const y=lerp(yt+3,yb-3,u);if(l.every(z=>Math.hypot(z.x-x,z.y-y)>5.6))l.push({x:x,y:y});}
    l.forEach((c,i)=>{c.e=sv('g',{transform:'translate('+c.x.toFixed(1)+' '+c.y.toFixed(1)+')'},q);sv('circle',{r:3.5,fill:'#7a4a2c',stroke:'#f3d9b0','stroke-width':.7},c.e);sv('circle',{r:1.1,fill:'#f3d9b0'},c.e);});return l;});
  [150,210].forEach(x=>sv('circle',{cx:x,cy:128,r:18,fill:'#dba08e',stroke:'#a8705f','stroke-width':.8},a));
  sv('ellipse',{cx:180,cy:76,rx:19,ry:21,fill:'#d9bfa8',stroke:'#b0907c','stroke-width':.8},a);sv('ellipse',{cx:180,cy:76,rx:4,ry:6,fill:'#8fb6cf',stroke:'#4f7d99','stroke-width':.8},a);
  hinw(a,180,244,'middle',246,170,'Substantia nigra',14,'nigra');sv('line',{class:'lab',x1:180,y1:230,x2:114,y2:170,stroke:LIN,'stroke-width':.9},a);
  hinw(a,308,46,'middle',222,118,'Nucleus ruber',13);hinw(a,62,40,'end',174,74,'Aquädukt',13);
  st({x:180,y:16,'text-anchor':'middle','font-size':12,fill:MUT,class:'lab'},'hinten',a);st({x:180,y:259,'text-anchor':'middle','font-size':12,fill:MUT,class:'lab'},'vorn',a);
}
function buildKreis(){
  const [a,b]=paneSvg(HI.re.kreis,'0 0 360 262','0 0 360 262','Schaltkreis der Bewegungssteuerung');HI.ka=[];
  const defs=sv('defs',{},b);[['g','#2e8b57'],['r','#a3271c'],['o','#d9871f'],['s','#5b6a74']].forEach(q=>{const m=sv('marker',{id:'pf'+q[0],viewBox:'0 0 10 10',refX:6,refY:5,markerWidth:9,markerHeight:9,markerUnits:'userSpaceOnUse',orient:'auto-start-reverse'},defs);sv('path',{d:'M0 0L10 5L0 10Z',fill:q[1]},m);});
  const ar=(id,pts,c,anz)=>{const P=mkPath(pts),o={id:id,P:P,l:sv('path',{d:kurve(pts),fill:'none',stroke:c[1],'stroke-width':3,'marker-end':'url(#pf'+c[0]+')',opacity:.75},b),d:[]};for(let i=0;i<anz;i++)o.d.push(sv('circle',{r:3,fill:'#fff',stroke:c[1],'stroke-width':1.6},b));HI.ka.push(o);HI['k_'+id]=o;};
  const gr=['g','#2e8b57'],ro=['r','#a3271c'],or=['o','#d9871f'],gu=['s','#5b6a74'];
  ar('rs',[[128,38],[70,58],[58,92]],gr,2);ar('sp',[[84,126],[116,150],[140,158]],gu,2);ar('pt',[[220,158],[252,152],[288,133]],ro,3);ar('tr',[[300,92],[290,58],[234,38]],gr,3);ar('ns',[[58,206],[52,168],[56,128]],or,3);ar('rm',[[180,48],[180,68],[180,92]],gr,3);
  const kn=(x,y,w,t,t2,f)=>{sv('rect',{x:x-w/2,y:y-17,width:w,height:34,rx:11,fill:f,stroke:'#8f6f61','stroke-width':1.2},a);st({x:x,y:y+(t2?-1:5),'text-anchor':'middle','font-size':14,'font-weight':600,fill:INK},t,a);if(t2)st({x:x,y:y+12,'text-anchor':'middle','font-size':11,fill:INK},t2,a);};
  kn(180,30,108,'Hirnrinde','motorisch','#ecd8cc');kn(58,109,92,'Striatum',null,'#f3c9a3');kn(180,160,80,'Pallidum','bremst','#f7dfae');kn(302,109,90,'Thalamus','treibt an','#c5dfbf');kn(66,224,122,'Substantia nigra',null,'#d8cbc4');kn(180,108,86,'Bewegung',null,'#e6f0f0');
  st({x:64,y:172,'font-size':12,fill:'#8a5308','font-weight':600},'Dopamin',a);
  [['#2e8b57','treibt an'],['#a3271c','bremst'],['#d9871f','Dopamin']].forEach((q,i)=>{sv('line',{x1:176,y1:206+i*17,x2:198,y2:206+i*17,stroke:q[1]==='bremst'?q[0]:q[0],'stroke-width':4},a);st({x:206,y:210+i*17,'font-size':12,fill:MUT},q[1],a);});
}
function hirnStatisch(){ // nur bei Aenderung
  const bef=new Set(R.A.bef);
  for(const k in HI.zc)HI.zc[k].forEach(e=>setA(e,'opacity',bef.has(k)?(k==='mark'||k==='putamenblock'?'1':k==='rinde'?'.45':'.8'):(k==='putamenblock'&&R.block>.1?'1':'0')));
  for(const k in HI.zs)HI.zs[k].forEach(e=>setA(e,'opacity',bef.has(k)||(k==='lc'&&bef.has('bruecke'))?(k==='rinde'?'.45':'.8'):'0'));
  const as=R.asym*.22,nl=c01(R.n*(1-as)),nr=c01(R.n*(1+as*.6));
  const nf=n=>mix([222,196,160],[43,26,22],Math.pow(n,.8));
  setA(HI.c.Substantia_nigra_R,'fill',nf(nr));setA(HI.c.Substantia_nigra_L,'fill',nf(nl));setA(HI.g.Substantia_nigra_R,'fill',nf(R.n));
  [[0,nl],[1,nr]].forEach(q=>{setA(HI.band[q[0]],'opacity',(.05+.9*Math.pow(q[1],1.15)).toFixed(2));HI.mz[q[0]].forEach((c,i)=>setA(c.e,'opacity',i<Math.round(34*q[1])?'1':'0'));});
  const sf=mix([233,214,196],[236,150,72],R.D/1.1);['Putamen_R','Putamen_L'].forEach(n=>setA(HI.c[n],'fill',sf));
  const cf=mix([222,216,226],[166,136,208],R.D/1.1);['Nucleus_caudatus_R','Nucleus_caudatus_L'].forEach(n=>setA(HI.c[n],'fill',cf));setA(HI.g.Nucleus_caudatus_R,'fill',cf);
  ['seite','mittel','kreis'].forEach(k=>HI.re[k].hidden=S.hirn!==k);
  const M=R.M,d=R.s.dysk;const wd={rs:3,sp:3,pt:clamp(2.2+7*M-1.6*d,1,10),tr:clamp(6-5*M+3*d,1,9),ns:clamp(6*R.D,.6,8),rm:clamp(6-4.6*M+3*d,1,9)};
  HI.ka.forEach(o=>{o.w=wd[o.id];setA(o.l,'stroke-width',o.w.toFixed(1));setA(o.l,'opacity',o.id==='ns'&&R.D<.08?'.25':'.75');});
}
let hz=0;
function hirnDyn(dt){hz+=dt;
  const an=Math.round(28*c01(R.D/1.25));
  HI.dots.forEach((d,i)=>{if(i>=an){setA(d,'opacity','0');return;}const w=HI.wege[i%4],p=frac(hz*.28+i*.619);const q=along(w,Math.min(1,p*1.25));setA(d,'opacity',p>.8?((1-p)*5).toFixed(2):'1');tr(d,q[0]+(p>.8?Math.sin(i*7)*7*(p-.8)*5:0),q[1]+(p>.8?Math.cos(i*5)*8*(p-.8)*5:0));});
  if(S.hirn==='kreis')HI.ka.forEach(o=>{const v=.12+.05*o.w;o.ph=(o.ph||0)+dt*v;const n=o.d.length;o.d.forEach((d,i)=>{const on=i<Math.max(o.w<1?0:1,Math.round(o.w/7*n));setA(d,'opacity',on?'1':'0');if(on){const q=along(o.P,frac(o.ph+i/n)*.92);tr(d,q[0],q[1]);}});});
}
/* =====================================================================
   4. Grafik 2: Nervenzellen und Muskel
   ===================================================================== */
const REST=[169,207,224],MID=[246,226,170],EXC=[240,150,60],HYP=[112,150,198];
function colU(u){if(u>=0){const t=Math.round(c01(u/.8)*20)/20;return t<.5?mix(REST,MID,t*2):mix(MID,EXC,(t-.5)*2);}return mix(REST,HYP,Math.round(c01(-u/.2)*20)/20);}
const N=40,AX0=248,AX1=690,CW=(AX1-AX0)/N,AY=455;
const NODES=[0,8,16,24,32,39],NODESET=new Set(NODES);
function cx(i){return AX0+(i+.5)*CW;}
const D1=.1,D2=.3,D3=.55;
function apU(s){if(s<0||s>=D3)return 0;if(s<D1)return .25+.75*ease(s/D1);if(s<D2)return 1-1.2*ease((s-D1)/(D2-D1));return -.2*(1-ease((s-D2)/(D3-D2)));}
function phaseOf(s){return s<0||s>=D3?0:s<D1?1:s<D2?2:3;}
let T=0,Vh=0,kraft=0,achT=-99,dopaT=-99,naT=-99,nextNig=.3,zyk=0,nextV=.5,burst=0;
const comp=[];for(let i=0;i<N;i++)comp.push({last:-99,pend:Infinity});
const SYN=[{id:'a',x0:20,y0:372,x1:78,y1:414,t:'e',off:0},{id:'b',x0:4,y0:470,x1:62,y1:462,t:'e',off:.03},{id:'c',x0:150,y0:350,x1:146,y1:398,t:'e',off:.05}];
SYN.forEach(s=>{s.start=Infinity;s.p=-1;});
const NE={};
const VO=[];let bef=0,vz=0,pv=0;
function volley(){NE.pq.push(T);if(NE.pq.length>6)NE.pq.shift();VO.push(T+.85);}
function feuer(i,t){comp[i].last=t;if(i===N-1){achT=t+.14;return;}comp[i+1].pend=t+(NODESET.has(i+1)?.08:.006);}
function neuStep(dt,steht){
  T+=dt;const s=R.s,P=plan(s.brady);
  if(steht){}else if(zyk+dt>=P[10]){zyk=0;bef=0;}else zyk+=dt;
  const k=schritt(zyk,P);
  if(S.big==='neuron'&&(S.lupe==='dopa'||S.lupe==='zelle')){if(T>=nextNig){naT=T;nextNig=T+2.7;}}
  else if(vz<P[1]&&zyk>=P[1])naT=T;
  vz=zyk;
  if(naT>0&&T>=naT+1.25&&dopaT<naT)dopaT=T;
  // Befehle: so viele, wie die Bremse durchlässt; in Ruhe nur bei Tremor, Rigor, Dyskinesien
  const wv=s.brady>=.93?0:s.brady>=.7?1:s.brady>=.35?2:s.brady>=.12?3:4;
  if(k===5||k===6){if(bef<wv&&zyk>=P[5]+bef*.5){volley();bef++;}nextV=T+.5;}
  else if(k>=7&&zittert(s)){const ph=frac(T/TKT);if(gleich(zyk,P,s.tremor)>.9&&ph>.3&&pv<=.3)volley();pv=ph;}
  else if(k>=7&&T>=nextV){let nx=.12;
    if(s.rigor>.15){volley();nx=.62;}
    else if(s.dysk>.2){volley();nx=.7+zufall()*1.1;}
    nextV=T+nx;}
  while(VO.length&&T>=VO[0]){VO.shift();SYN.forEach(q=>q.start=T+q.off);}
  for(const q of SYN){if(T>=q.start){q.p=q.start;q.start=Infinity;}if(q.p>=0&&T-q.p>=.4){q.p=-1;Vh+=.42;}}
  Vh*=Math.exp(-dt/.5);
  if(Vh>=1&&T-comp[0].last>=D3){Vh=0;feuer(0,T);}
  for(let i=1;i<N;i++){const c=comp[i];if(c.pend<=T){const t=c.pend;c.pend=Infinity;feuer(i,t);}}
  if(achT>0&&T>=achT&&!NE.gez){NE.gez=achT;kz=Math.min(1,kz+.62*(schritt(zyk,plan(R.s.brady))<7?1-.75*R.s.brady:.75));}if(NE.gez&&achT!==NE.gez)NE.gez=0;
  kz*=Math.exp(-dt/.75);kraft+=(kz-kraft)*Math.min(1,dt*9);
}
let kz=0;
function bolt(p,sc){const g=sv('g',{opacity:0},p);sv('polygon',{points:'-3,-12 6,-12 1,-3 7,-3 -4,12 -1,1 -6,1',fill:'#f7c518',stroke:'#7a5200','stroke-width':1.2,'stroke-linejoin':'round',transform:'scale('+(sc||1)+')'},g);return g;}
function nzelle(p,x,y,r,fill,den){den.forEach(d=>{const q=d.map(z=>[x+z[0]*r,y+z[1]*r]);sv('path',{d:kurve(q),stroke:OUT,'stroke-width':r*.24,fill:'none','stroke-linecap':'round'},p);});den.forEach(d=>{const q=d.map(z=>[x+z[0]*r,y+z[1]*r]);sv('path',{d:kurve(q),stroke:fill,'stroke-width':r*.24-4,fill:'none','stroke-linecap':'round'},p);});
  const e=sv('ellipse',{cx:x,cy:y,rx:r,ry:r*.84,fill:fill,stroke:OUT,'stroke-width':2.2},p);den.forEach(d=>{const q=d.slice(0,2).map(z=>[x+z[0]*r,y+z[1]*r]);sv('path',{d:kurve([[x,y],[lerp(q[0][0],q[1][0],.4),lerp(q[0][1],q[1][1],.4)]]),stroke:fill,'stroke-width':r*.24-4,fill:'none'},p);});return e;}
function buildNeuron(){
  const pk=$('pKette');const a=NE.a=sv('svg',{class:'stat',viewBox:'0 0 1000 600',role:'img','aria-label':'Kette vom Nigra-Neuron über das Striatum bis zur motorischen Endplatte'},pk);const b=NE.b=sv('svg',{class:'dyn',viewBox:'0 0 1000 600','aria-hidden':'true'},pk);
  const zone=(x,y,w,hh,f)=>sv('rect',{x:x,y:y,width:w,height:hh,rx:18,fill:f},a);
  NE.zo=[zone(6,34,236,236,'#f3ece6'),zone(356,34,210,236,'#fbf0e4'),zone(578,34,416,236,'#eef4ee'),zone(6,326,232,250,'#eef2f6'),zone(738,326,256,250,'#f9ebe8')];NE.zo.forEach(e=>e.setAttribute('stroke-width',4));
  const T1=(x,y,t,an,f)=>st({x:x,y:y,'text-anchor':an||'start','font-size':24,'font-weight':600,fill:f||INK},t,a);
  T1(16,24,'Mittelhirn');T1(366,24,'Striatum');T1(588,24,'Bewegungsschleife');T1(30,319,'Rückenmark');T1(748,319,'Muskel');
  // Zellgruppe Nigra
  NE.kl=[[42,72],[92,58],[150,62],[204,78],[40,232],[92,246],[152,244],[206,226],[216,112]].map((p,i)=>{const g=sv('g',{transform:'translate('+p[0]+' '+p[1]+') rotate('+i*37+')'},a);const ge=sv('path',{d:'M-17 0L-9 -3C-7 -10 5 -12 9 -4L18 -2L9 3C6 11 -6 10 -9 4Z',fill:'none',stroke:'#b7a597','stroke-width':1.3,'stroke-dasharray':'3 2'},g);const v=sv('g',{},g);sv('path',{d:'M-17 0L-9 -3C-7 -10 5 -12 9 -4L18 -2L9 3C6 11 -6 10 -9 4Z',fill:'#e8d2b4',stroke:'#8a6a4a','stroke-width':1.4},v);sv('circle',{r:5.2,fill:'#3b2620'},v);return v;});
  NE.nig=sv('g',{},a);
  NE.nAx=mkPath([[165,154],[220,147],[290,157],[350,150],[390,150]]);const ax=kurve(NE.nAx.pts);
  sv('path',{d:ax,stroke:OUT,'stroke-width':13,fill:'none'},NE.nig);NE.nAxF=sv('path',{d:ax,stroke:colU(0),'stroke-width':8.5,fill:'none'},NE.nig);
  const br=[[[384,150],[404,132],[420,108]],[[384,150],[409,150],[430,152]],[[384,150],[404,170],[420,198]]];
  br.forEach(q=>{sv('path',{d:kurve(q),stroke:OUT,'stroke-width':11,fill:'none','stroke-linecap':'round'},NE.nig);});NE.nBr=br.map(q=>sv('path',{d:kurve(q),stroke:colU(0),'stroke-width':7,fill:'none','stroke-linecap':'round'},NE.nig));
  NE.nKn=[[426,100],[440,152],[426,206]].map(p=>{const e=sv('ellipse',{cx:p[0],cy:p[1],rx:15,ry:13,fill:FILL,stroke:OUT,'stroke-width':2.2},NE.nig);return e;});
  NE.nVes=[];[[426,100],[440,152],[426,206]].forEach(p=>{[[-5,-3],[4,-4],[-1,4],[7,3]].forEach(q=>NE.nVes.push(sv('circle',{cx:p[0]+q[0],cy:p[1]+q[1],r:2.8,fill:'#f39a1f',stroke:'#7a4300','stroke-width':.6},NE.nig)));});
  NE.nSoma=nzelle(NE.nig,122,154,46,'#efdcc0',[[[-.7,-.5],[-1.2,-.9],[-1.7,-1]],[[-.8,.3],[-1.4,.5],[-1.9,.9]],[[.2,.7],[.3,1.2],[.1,1.6]],[[.2,-.7],[.5,-1.2],[.4,-1.6]]]);
  const r=rng(9);NE.mel=[];for(let i=0;i<26;i++){const w=r()*6.28,q=.42+r()*.45;NE.mel.push(sv('circle',{cx:122+Math.cos(w)*40*q,cy:154+Math.sin(w)*32*q,r:2.6+r()*1.6,fill:'#3b2620'},NE.nig));}
  sv('circle',{cx:120,cy:152,r:13,fill:'#f7ead2',stroke:'#a8835a','stroke-width':1.5},NE.nig);sv('circle',{cx:123,cy:149,r:4,fill:'#a8835a'},NE.nig);
  NE.lewy=sv('g',{opacity:0},NE.nig);sv('circle',{cx:140,cy:174,r:9,fill:'#e59aa6',stroke:'#fff','stroke-width':3},NE.lewy);sv('circle',{cx:140,cy:174,r:4.5,fill:'#b5495c'},NE.lewy);
  // Striatum-Zelle
  NE.halo=sv('ellipse',{cx:522,cy:152,rx:58,ry:52,fill:'#ff9d2e',opacity:0},a);
  NE.str=nzelle(a,522,152,38,'#f3c9a3',[[[-.5,-.6],[-1.1,-1],[-1.9,-1.2]],[[-.8,0],[-1.2,.02],[-1.65,0]],[[-.5,.6],[-1.1,1],[-1.9,1.25]],[[.3,-.7],[.6,-1.4],[.8,-2]],[[.3,.7],[.5,1.4],[.9,2]]]);sv('circle',{cx:522,cy:152,r:12,fill:'#ead3ae',stroke:'#a8835a'},a);
  NE.strX=sv('g',{opacity:0},a);sv('path',{d:'M500 130L544 174M544 130L500 174',stroke:'#a3271c','stroke-width':6,'stroke-linecap':'round'},NE.strX);
  NE.bl=[[442,100],[457,152],[442,206]].map(p=>{const g=sv('g',{transform:'translate('+p[0]+' '+p[1]+')',opacity:0},b);sv('rect',{x:-5,y:-9,width:10,height:18,rx:3,fill:'#3d4a54',stroke:'#fff','stroke-width':1.4},g);return g;});
  NE.ago=[[444,90],[460,142],[444,196]].map(p=>{const g=sv('g',{transform:'translate('+p[0]+' '+p[1]+')',opacity:0},b);sv('polygon',{points:'0,-7 6,-3.5 6,3.5 0,7 -6,3.5 -6,-3.5',fill:'#3b6fb6',stroke:'#fff','stroke-width':1.3},g);return g;});
  NE.dDot=[];for(let i=0;i<18;i++)NE.dDot.push(sv('circle',{r:4.4,fill:'#f39a1f',stroke:'#7a4300','stroke-width':.8,opacity:0},b));
  // Pyramidenbahn
  sv('path',{d:'M943 172V270Q943 286 923 286H40Q14 286 14 312V356Q14 372 30 382',fill:'none',stroke:OUT,'stroke-width':9},a);sv('path',{d:'M943 172V270Q943 286 923 286H40Q14 286 14 312V356Q14 372 30 382',fill:'none',stroke:'#efe1c8','stroke-width':5},a);
  NE.pyr=mkPath([[943,172],[943,272],[923,286],[40,286],[14,310],[14,358],[30,382]]);NE.pd=[0,1,2,3,4,5].map(()=>sv('circle',{r:8,fill:'#f7c518',stroke:'#7a5200','stroke-width':1.8,opacity:0},b));NE.pq=[];
  st({x:430,y:314,'text-anchor':'middle','font-size':19,fill:MUT},'Bewegungsbefehl',a);
  // Dopamin-Pakete auf dem Weg, Levodopa aus dem Blut
  NE.pak=[];for(let i=0;i<7;i++){const g=sv('g',{opacity:0},b);sv('circle',{r:10,fill:'#fff',stroke:'#7a4300','stroke-width':1.8},g);[[-3.4,2.4],[3.4,2.4],[0,-3.6]].forEach(q=>sv('circle',{cx:q[0],cy:q[1],r:3,fill:'#f39a1f',stroke:'#7a4300','stroke-width':.7},g));NE.pak.push(g);}
  NE.ldK=[0,1,2,3].map(()=>ion('ld',b));
  NE.loop=schleife(sv('g',{transform:'translate(578 34)'},b),false);
  NE.abs=st({x:760,y:262,'text-anchor':'middle','font-size':20,'font-weight':600,fill:'#2a6f73'},'',b);
  NE.nr=[[974,196],[222,56],[546,56],[598,56],[872,188],[894,286],[974,346],[600,216],[804,58],[974,552]].map((p,i)=>{const g=sv('g',{transform:'translate('+p[0]+' '+p[1]+')'},b),c=sv('circle',{r:14,fill:'#fff',stroke:'#2a6f73','stroke-width':2.4},g),t=st({y:6,'text-anchor':'middle','font-size':17,'font-weight':700,fill:'#2a6f73'},String(i+1),g);return{c:c,t:t};});
  // motorisches Neuron (aus dem Neuron-Modell)
  SYN.forEach(s=>{sv('line',{x1:s.x0,y1:s.y0,x2:s.x1,y2:s.y1,stroke:OUT,'stroke-width':8,'stroke-linecap':'round'},a);sv('line',{x1:s.x0,y1:s.y0,x2:s.x1,y2:s.y1,stroke:'#efe1c8','stroke-width':5,'stroke-linecap':'round'},a);});
  sv('path',{d:'M175 428C205 438 225 447 250 447L250 463C228 464 208 473 175 484Z',fill:FILL,stroke:OUT,'stroke-width':2},a);
  NE.hill=sv('path',{d:'M186 434C210 441 228 448 250 448L250 462C228 463 210 471 186 478Z',fill:colU(0)},a);
  nzelle(a,130,455,56,FILL,[[[-.6,-.5],[-.95,-.8],[-1.25,-.98]],[[-.8,.1],[-1.2,.12],[-1.6,.2]],[[-.4,.7],[-.7,1.2],[-1.1,1.6]],[[.1,-.75],[.28,-1.1],[.3,-1.4]],[[.2,.7],[.4,1.2],[.5,1.7]]]);
  sv('circle',{cx:122,cy:455,r:18,fill:'#ead3ae',stroke:'#a8835a','stroke-width':1.5},a);sv('circle',{cx:126,cy:450,r:5,fill:OUT},a);
  NE.comps=[];for(let i=0;i<N;i++)NE.comps.push(sv('rect',{x:(AX0+i*CW).toFixed(2),y:AY-8,width:(CW+.6).toFixed(2),height:16,fill:colU(0)},b));
  [AY-9,AY+9].forEach(y=>sv('line',{x1:AX0,y1:y,x2:AX1+2,y2:y,stroke:OUT,'stroke-width':2.5},b));
  for(let k=0;k<5;k++){const x0=AX0+(8*k+1)*CW+1.5,x1=AX0+(k<4?8*k+8:39)*CW-1.5;[AY-30,AY+10].forEach(y=>{sv('rect',{x:x0,y:y,width:x1-x0,height:20,rx:8,fill:'#fffaf0',stroke:'#b9a074','stroke-width':1.6},a);[6,12].forEach(q=>sv('line',{x1:x0+5,y1:y+q+1,x2:x1-5,y2:y+q+1,stroke:'#e4d3b2'},a));});}
  NE.nb=NODES.map(i=>{const g=bolt(b,1);g.setAttribute('transform','translate('+cx(i)+' '+(AY-44)+')');return g;});
  // Muskel
  NE.mus=sv('g',{},b);NE.fas=[];for(let i=0;i<4;i++)NE.fas.push({k:sv('path',{fill:'#d98b7e',stroke:'#9c4a3e','stroke-width':2},NE.mus),s:sv('path',{fill:'none',stroke:'#b8645a','stroke-width':2},NE.mus)});
  sv('path',{d:'M688 455C708 455 716 440 728 428M688 455C714 456 720 458 738 458M688 455C708 456 716 472 728 484',fill:'none',stroke:OUT,'stroke-width':15,'stroke-linecap':'round'},b);NE.tb=sv('path',{d:'M688 455C708 455 716 440 728 428M688 455C714 456 720 458 738 458M688 455C708 456 716 472 728 484',fill:'none',stroke:colU(0),'stroke-width':10,'stroke-linecap':'round'},b);
  NE.ep=[[733,424],[744,458],[733,488]].map(p=>sv('ellipse',{cx:p[0],cy:p[1],rx:13,ry:12,fill:FILL,stroke:OUT,'stroke-width':2},b));
  NE.ach=[];for(let i=0;i<9;i++)NE.ach.push(sv('circle',{r:3.2,fill:'#2e8b57',stroke:'#14492c','stroke-width':.8,opacity:0},b));
  NE.sp=SYN.map(()=>sv('circle',{r:6,fill:'#f7c518',stroke:'#7a5200','stroke-width':1.5,opacity:0},b));
  SYN.forEach(s=>{const g=sv('g',{},b);sv('circle',{cx:s.x1,cy:s.y1,r:10,fill:'#2e8b57',stroke:'#1d5c39','stroke-width':2},g);st({x:s.x1,y:s.y1+5.5,'text-anchor':'middle','font-size':16,'font-weight':700,fill:'#fff'},'+',g);});
  // Beschriftung
  const L=(t,x,y,an,px,py)=>{const g=sv('g',{class:'lab'},a);sv('line',{x1:x,y1:y<py?y+5:y-15,x2:px,y2:py,stroke:LIN},g);st({x:x,y:y,'text-anchor':an,'font-size':19,fill:INK},t,g);};
  L('Nigra-Neuron',300,82,'middle',166,138);L('Axon',300,212,'middle',300,162);L('Dopamin-Synapse',462,262,'middle',447,208);
  L('motorisches Neuron',330,560,'middle',178,478);L('Myelinscheide',400,378,'middle',408,424);L('Ranvier-Schnürring',560,530,'middle',cx(24),468);L('motorische Endplatte',728,372,'end',734,412);
  NE.pl=$('pLupe');
}
function legKette(){const L=$('lupeLeg');[['#f39a1f','Dopamin'],['#2e8b57','Acetylcholin'],['#f7c518','Signal']].forEach(q=>{const s=h('span',null,null,L),v=sv('svg',{width:12,height:12,viewBox:'0 0 12 12','aria-hidden':'true'},s);sv('circle',{cx:6,cy:6,r:4.6,fill:q[0],stroke:'#4a3a20'},v);h('span',null,q[1],s);});}
function neuStatisch(){
  const A=R.A,n=R.n;NE.kl.forEach((e,i)=>setA(e,'opacity',c01(n*9.6-i-.2).toFixed(2)));
  setA(NE.nig,'opacity',(n<.04?.28:lerp(.62,1,c01(n*1.6))).toFixed(2));NE.mel.forEach((e,i)=>setA(e,'opacity',i<8+18*n?'1':'0'));
  setA(NE.lewy,'opacity',A.lewy&&A.id!=='gesund'&&n<.9?'1':'0');const nv=Math.round(12*c01(R.D));NE.nVes.forEach((e,i)=>setA(e,'opacity',(i*5)%12<nv?'1':'0'));
  NE.bl.forEach((e,i)=>setA(e,'opacity',R.block>.1&&(R.block>.6||i<2)?'1':'0'));NE.ago.forEach(e=>setA(e,'opacity',S.ag?'1':'0'));
  setA(NE.strX,'opacity',R.rec<.6?'.75':'0');
}
const FY=[372,412,466,512];
function neuDyn(){
  const P=plan(R.s.brady),sx=schritt(zyk,P),a=T-naT,u=a>=0&&a<.5?1-a/.5:0;
  setA(NE.nAxF,'stroke',colU(R.n>.02?u*.9:0));const bu=a>1&&a<1.5?1-(a-1)/.5:0;NE.nBr.forEach(e=>setA(e,'stroke',colU(R.n>.03?bu*.9:0)));
  NE.kl.forEach((e,i)=>{const p=a>=0&&a<.6&&i<R.n*9.6-.2;setA(e,'transform',p?'scale('+(1+.3*Math.sin(Math.PI*a/.6)).toFixed(2)+')':'');});
  const np=Math.round(7*Math.min(R.nat,R.D+.05));NE.pak.forEach((g,i)=>{const p=(a-.05-i*.075)/.85;if(i>=np||p<0||p>1){setA(g,'opacity','0');return;}const q=along(NE.nAx,p);setA(g,'opacity','1');tr(g,q[0],q[1]);});
  NE.ldK.forEach((g,i)=>{const p=(a-.1-i*.12)/.95;if(!S.ld||S.zeit>2||i>S.ld||p<0||p>1){setA(g,'opacity','0');return;}setA(g,'opacity','1');tr(g,lerp(376+i*9,[424,438,424,432][i],ease(p)),lerp(46,[100,152,206,140][i],ease(p)),' scale(1.4)');});
  const d=T-dopaT,anz=Math.round(18*c01(R.D/1.2));NE.dDot.forEach((e,i)=>{if(i>=anz||d<0||d>1.6){setA(e,'opacity','0');return;}const s=i%3,zu=R.block>.1&&(R.block>.6||s<2),p=ease(d/.5),x0=[439,454,439][s],y=[98,152,208][s]+((i*37)%19-9),x=lerp(x0,x0+(zu?4:18)+(i%4)*3,p);setA(e,'opacity',d>1.1?((1.6-d)*2).toFixed(2):'1');tr(e,x,y);});
  // Striatum und Schleife
  const o=lage(zyk,P,R.w,R.s.brady,R.s.dysk,zittert(R.s)?R.s.tremor:0);setA(NE.halo,'opacity',(o.str*.55).toFixed(2));setA(NE.str,'fill',mix([232,222,212],[255,170,82],.1+.9*o.str));NE.loop(o);
  NE.nr.forEach((n,i)=>{const on=i===sx;setA(n.c,'fill',on?'#2a6f73':'#fff');setA(n.t,'fill',on?'#fff':'#2a6f73');setA(n.c,'r',on?18:14);});
  const zi=[2,0,1,2,2,3,4,2,2,4][sx];NE.zo.forEach((e,i)=>setA(e,'stroke',i===zi?'#2a6f73':'none'));
  if(kChip){kChip(sx);setT($('kText'),kSatz(sx));}
  setT(NE.abs,sx<7?'Absicht: bewegen':'Absicht: Ruhe');
  NE.pd.forEach((e,i)=>{const t=NE.pq[i];const p=t==null?2:(T-t)/.85;if(p>1){setA(e,'opacity','0');return;}const q=along(NE.pyr,p);setA(e,'opacity','1');tr(e,q[0],q[1]);});
  SYN.forEach((s,i)=>{const e=NE.sp[i];if(s.p>=0){const p=(T-s.p)/.4;setA(e,'opacity','1');tr(e,lerp(s.x0,s.x1,p),lerp(s.y0,s.y1,p));}else setA(e,'opacity','0');});
  for(let i=0;i<N;i++){const s=T-comp[i].last,p=!NODESET.has(i);let v=p?(s>=0&&s<.6?.55*Math.exp(-s/.12):0):apU(s);if(i===0&&s>=D3)v=Vh*.25;setA(NE.comps[i],'fill',colU(v));if(i===0)setA(NE.hill,'fill',colU(v));}
  NE.nb.forEach((g,k)=>{const s=T-comp[NODES[k]].last;setA(g,'opacity',s>=0&&s<.22?(1-s/.22).toFixed(2):'0');});
  const e=T-comp[N-1].last;setA(NE.tb,'stroke',colU(e>=0&&e<.4?(1-e/.4)*.9:0));
  const q=T-achT;NE.ach.forEach((c,i)=>{if(q<0||q>.6){setA(c,'opacity','0');return;}const s=i%3;setA(c,'opacity',(1-q/.6).toFixed(2));tr(c,[746,757,746][s]+q*24,[424,458,488][s]+(i-4)*2);});
  // Muskelfasern: kürzer und dicker bei Kontraktion
  const k=kraft,x1=lerp(984,908,k),x0=762;
  NE.fas.forEach((f,i)=>{const y=[384,428,474,518][i],hh=lerp(14,23,k);f.k.setAttribute('d','M'+x0+' '+(y-8)+'C'+(x0+40)+' '+(y-hh*1.15)+' '+(x1-40)+' '+(y-hh*1.15)+' '+x1+' '+(y-7)+'L'+x1+' '+(y+7)+'C'+(x1-40)+' '+(y+hh*1.15)+' '+(x0+40)+' '+(y+hh*1.15)+' '+x0+' '+(y+8)+'Z');
    let s='';for(let j=1;j<13;j++){const t=j/13,x=lerp(x0,x1,t),z=lerp(8,hh,Math.sin(Math.PI*t));s+='M'+x.toFixed(1)+' '+(y-z+1).toFixed(1)+'q3 '+(z-1).toFixed(1)+' 0 '+(2*z-2).toFixed(1);}f.s.setAttribute('d',s);});
  if(NE.lu)NE.lu();
}
/* =====================================================================
   5. Lupen
   ===================================================================== */
function ion(kind,p){const g=sv('g',{opacity:0},p);
  if(kind==='na'){sv('circle',{r:9.5,fill:'#f0a04b',stroke:'#8a4a0c','stroke-width':1.3},g);st({y:3.5,'text-anchor':'middle','font-size':9.5,'font-weight':700,fill:'#3a1d00'},'Na',g);}
  else if(kind==='k'){sv('rect',{x:-9,y:-9,width:18,height:18,rx:4,fill:'#3b6fb6',stroke:'#1f3f6e','stroke-width':1.3},g);st({y:4,'text-anchor':'middle','font-size':11,'font-weight':700,fill:'#fff'},'K',g);}
  else if(kind==='ca'){sv('polygon',{points:'0,-11 11,0 0,11 -11,0',fill:'#d4a72c',stroke:'#7a5a00','stroke-width':1.3},g);st({y:3.5,'text-anchor':'middle','font-size':9,'font-weight':700,fill:'#3a2a00'},'Ca',g);}
  else if(kind==='da')sv('circle',{r:4.8,fill:'#f39a1f',stroke:'#7a4300','stroke-width':1.1},g);
  else if(kind==='ach')sv('circle',{r:4.5,fill:'#2e8b57',stroke:'#14492c','stroke-width':1},g);
  else if(kind==='ld'){sv('rect',{x:-9,y:-6,width:18,height:12,rx:6,fill:'#fff',stroke:'#7a4300','stroke-width':1.4},g);sv('path',{d:'M0 -6h3a6 6 0 0 1 0 12h-3Z',fill:'#f39a1f'},g);}
  else if(kind==='ag')sv('polygon',{points:'0,-7 6,-3.5 6,3.5 0,7 -6,3.5 -6,-3.5',fill:'#3b6fb6',stroke:'#fff','stroke-width':1.2},g);
  else if(kind==='bl')sv('rect',{x:-6,y:-8,width:12,height:16,rx:3,fill:'#3d4a54',stroke:'#fff','stroke-width':1.3},g);
  return g;}
function lt(p,t,x,y,an,px,py,fs){if(px!=null)sv('line',{x1:x,y1:y<py?y+4:y-11,x2:px,y2:py,stroke:LIN},p);return st({x:x,y:y,'text-anchor':an||'middle','font-size':fs||14,fill:INK},t,p);}
function setLeg(items){const L=$('lupeLeg');L.textContent='';items.forEach(i=>{const s=h('span',null,null,L),v=sv('svg',{width:16,height:16,viewBox:'-11 -11 22 22','aria-hidden':'true'},s);ion(i[0],v).setAttribute('opacity',1);h('span',null,i[1],s);});}
function setChips(l){const P=$('phases');P.textContent='';const c=l.map(t=>h('span',null,t,P));let on=-2;return i=>{if(i===on)return;on=i;c.forEach((e,k)=>e.className=k===i?'on':'');};}
function wheel(p,x,y,r){const g=sv('g',{transform:'translate('+x+' '+y+')'},p);sv('circle',{r:r+3,fill:'none',stroke:'#c7b28d','stroke-width':1.5,'stroke-dasharray':'3 3'},g);const rot=sv('g',{},g);for(let i=0;i<8;i++){const a=i*45;sv('rect',{x:-3,y:-r,width:6,height:r-6,rx:2,fill:'#8b6b45',transform:'rotate('+a+')'},rot);}sv('circle',{r:8,fill:'#6b4f30',stroke:'#3d2b18','stroke-width':1.5},rot);let om=0,an=0,l=T;return z=>{const d=clamp(T-l,0,.1);l=T;om+=(z-om)*Math.min(1,d*5);an+=om*d*57.3;setA(rot,'transform','rotate('+(-an%360).toFixed(1)+')');return om;};}
function buildLupe(){NE.pl.textContent='';const d=sv('svg',{viewBox:'0 0 640 230',role:'img','aria-label':'Vergrößerte Ansicht'},NE.pl);NE.lu=S.lupe==='loop'?luSchleife(d):S.lupe==='zelle'?luZelle(d):S.lupe==='dopa'?luSyn(d,'dopa'):S.lupe==='ach'?luSyn(d,'ach'):luNode(d);}
function membran(d,y){const df=sv('defs',{},d),p=sv('pattern',{id:'lip',width:12,height:32,patternUnits:'userSpaceOnUse',y:y},df);sv('rect',{width:12,height:32,fill:'#f3e6cc'},p);[4.5,27.5].forEach(q=>sv('circle',{cx:6,cy:q,r:4.2,fill:'#d8b98a'},p));[4.5,7.5].forEach(q=>sv('line',{x1:q,y1:8,x2:q,y2:24,stroke:'#d8b98a','stroke-width':1.2},p));sv('rect',{x:0,y:y,width:640,height:32,fill:'url(#lip)'},d);[y,y+32].forEach(q=>sv('line',{x1:0,y1:q,x2:640,y2:q,stroke:OUT,'stroke-width':1.5},d));}
function luNode(d){
  sv('rect',{width:640,height:92,fill:'#fbf7f0'},d);const ins=sv('rect',{x:0,y:124,width:640,height:106,fill:colU(0)},d);membran(d,92);
  [[-10,92],[548,650]].forEach(q=>{sv('rect',{x:q[0],y:26,width:q[1]-q[0],height:64,rx:10,fill:'#fffaf0',stroke:'#b9a074','stroke-width':2},d);for(let y=36;y<86;y+=9)sv('line',{x1:q[0]+8,y1:y,x2:q[1]-8,y2:y,stroke:'#e4d3b2'},d);});
  lt(d,'Myelin',42,20);lt(d,'Myelin',598,20);lt(d,'Ranvier-Schnürring',320,18,'middle',null,null,15);st({x:8,y:222,'font-size':14,fill:INK},'innen (Axon)',d);st({x:104,y:42,'font-size':14,fill:MUT},'außen',d);
  const ch=(x,c,s,n)=>{const l=sv('rect',{x:x-24,y:85,width:19,height:46,rx:6,fill:c,stroke:s,'stroke-width':2},d),r=sv('rect',{x:x+5,y:85,width:19,height:46,rx:6,fill:c,stroke:s,'stroke-width':2},d);lt(d,n,x,78);return[l,r];};
  const na=ch(190,'#f6c896','#a8611a','Natriumkanal'),k=ch(330,'#b5cbec','#2f5f9e','Kaliumkanal');sv('rect',{x:448,y:80,width:44,height:58,rx:16,fill:'#d6ead2',stroke:'#2e8b57','stroke-width':2},d);lt(d,'Na-K-Pumpe',470,73);
  const amb=[];const ad=(t,l)=>l.forEach(p=>{const g=ion(t,d);g.setAttribute('opacity',1);amb.push([g,p[0],p[1]]);});ad('na',[[130,58],[250,44],[270,68],[390,50],[416,70],[524,46],[300,40]]);ad('k',[[60,160],[90,196],[262,152],[400,170],[440,204],[540,160],[580,196],[290,160]]);
  const w=wheel(d,190,176,28);st({x:226,y:222,'font-size':13,fill:INK},'Schaufelrad (Modellbild)',d);
  const nf=[0,1,2,3].map(()=>ion('na',d)),kf=[0,1,2,3].map(()=>ion('k',d)),nP=mkPath([[178,24],[182,80],[186,128],[170,160],[142,222]]),kP=mkPath([[342,222],[334,170],[330,128],[330,82],[340,24]]);
  const sp=[0,1,2,3].map(()=>bolt(d,1.15));const chip=setChips(['Ruhepotenzial','Depolarisation','Repolarisation','Hyperpolarisation']);setLeg([['na','Natrium (Na⁺)'],['k','Kalium (K⁺)']]);
  return()=>{const s=T-comp[16].last,ph=phaseOf(s),u=apU(s);setA(ins,'fill',colU(u));chip(ph);const o=ph===1,p2=ph===2;tr(na[0],o?-8:0,0);tr(na[1],o?8:0,0);tr(k[0],p2?-7:0,0);tr(k[1],p2?7:0,0);
    nf.forEach((g,i)=>{const p=frac(T*1.6+i/4),q=along(nP,p);setA(g,'opacity',o?Math.min(1,(1-p)*4).toFixed(2):'0');tr(g,q[0],q[1]);});kf.forEach((g,i)=>{const p=frac(T*1.6+i/4),q=along(kP,p);setA(g,'opacity',p2?Math.min(1,(1-p)*4).toFixed(2):'0');tr(g,q[0],q[1]);});
    amb.forEach((a,i)=>tr(a[0],a[1]+Math.sin(T*1.7+i*2)*3,a[2]+Math.cos(T*1.3+i)*3));const om=w(o?7:0);sp.forEach((g,i)=>{const p=frac(T*1.9+i/4);setA(g,'opacity',om<.8?'0':(Math.min(1,om/4)*(1-p*.4)).toFixed(2));tr(g,226+p*360,176+Math.sin(p*9+i)*10);});};
}
function luSyn(d,typ){
  const da=typ==='dopa',tn=da?'da':'ach';
  sv('rect',{width:640,height:230,fill:'#fbf7f0'},d);const post=sv('rect',{x:0,y:142,width:640,height:88,fill:da?'#f3e3d2':'#ecc3ba'},d);
  sv('rect',{x:0,y:136,width:640,height:8,fill:'#f3e6cc',stroke:OUT,'stroke-width':1.5},d);
  const pre=sv('path',{d:'M110,0 L110,56 C110,92 150,100 200,100 L440,100 C490,100 530,92 530,56 L530,0 Z',fill:FILL,stroke:OUT,'stroke-width':2.5},d);
  st({x:10,y:20,'font-size':14,fill:INK},'',d);lt(d,da?'Endknöpfchen':'Endknöpfchen des',54,32,'middle');if(da)lt(d,'(Nigra)',54,49);else lt(d,'motorischen Neurons',56,49,'middle',null,null,11);st({x:8,y:222,'font-size':14,fill:INK},da?'innen (Striatum-Zelle)':'innen (Muskelfaser)',d);
  const ves=[[230,46,262],[318,58,320],[404,42,380],[470,62,0],[172,50,0],[356,26,0]].map(v=>{const g=sv('g',{},d);sv('circle',{r:15,fill:'#fff',stroke:'#8a7a5a','stroke-width':2},g);const k=[];for(let i=0;i<3;i++){const q=ion(tn,g);q.setAttribute('transform','translate('+(-6+i*6)+' '+(i===1?-4:4)+')');k.push(q);}return{g:g,k:k,x:v[0],y:v[1],f:v[2]};});
  const ca=[200,440].map(x=>[-14,3].map(o=>sv('rect',{x:x+o,y:89,width:11,height:22,rx:4,fill:'#ecd28b',stroke:'#7a5a00','stroke-width':1.5},d)));
  const RX=[262,320,380];const rec=RX.map(x=>[-1,1].map(s=>sv('path',{d:'M'+(x+s*16)+',122 L'+(x+s*16)+',148 L'+(x+s*4)+',148 L'+(x+s*4)+',131 Z',fill:da?'#c7b7e6':'#a9dcbf',stroke:da?'#5a3f8f':'#1d5c39','stroke-width':1.6},d)));
  if(da)[['D1',262],['D2',320],['D2',380]].forEach(q=>st({x:q[1],y:163,'text-anchor':'middle','font-size':12,'font-weight':700,fill:'#5a3f8f'},q[0],d));
  lt(d,'Vesikel',590,30,'middle',486,60);lt(d,'Calciumkanal',586,78,'middle',456,98);st({x:636,y:126,'text-anchor':'end','font-size':13,fill:INK},'synaptischer Spalt',d);
  lt(d,da?'Dopamin-Rezeptoren':'Rezeptoren',da?480:470,176,'middle',394,146);
  const caI=[0,1,2,3].map(()=>ion('ca',d)),trs=[];for(let i=0;i<15;i++)trs.push(ion(tn,d));
  let extra=()=>{};
  if(da){
    [0,1].forEach(i=>sv('rect',{x:140+i*13,y:86,width:9,height:22,rx:4,fill:'#e7b56a',stroke:'#7a4300','stroke-width':1.4},d));lt(d,'Rücktransport',96,132,'middle',146,109,13);
    const mg=sv('g',{},d);sv('path',{d:'M506 116a12 12 0 1 0 9 8l-9 2Z',fill:'#b9c7d1',stroke:MUT,'stroke-width':1.4},mg);const mx=sv('path',{d:'M492 114l22 22m0-22l-22 22',stroke:'#a3271c','stroke-width':3.4,'stroke-linecap':'round',opacity:0},mg);lt(d,'Enzym MAO-B',566,154,'middle',514,132,13);
    const ld=[0,1,2,3].map(()=>ion('ld',d)),ag=RX.map(x=>{const g=ion('ag',d);g.setAttribute('transform','translate('+x+' 126)');return g;}),bl=RX.map(x=>{const g=ion('bl',d);g.setAttribute('transform','translate('+x+' 127)');return g;});
    const sig=RX.map(()=>bolt(d,1));const leg=[['da','Dopamin'],['ca','Calcium (Ca²⁺)'],['ld','Levodopa'],['ag','Dopaminagonist'],['bl','Rezeptorblocker (Haloperidol, MCP)']];setLeg(leg);
    extra=a=>{setA(mx,'opacity',S.mao?'1':'0');const lp=mkPath([[70,0],[116,30],[150,44],[210,24]]);ld.forEach((g,i)=>{const on=S.ld&&S.zeit<3&&i<=S.ld,p=frac(T*.35+i/4),q=along(lp,p);setA(g,'opacity',on?Math.min(1,(1-p)*3).toFixed(2):'0');tr(g,q[0],q[1]);});
      ag.forEach((g,i)=>setA(g,'opacity',S.ag&&!(R.block>.6)?'1':'0'));bl.forEach((g,i)=>setA(g,'opacity',R.block>(i===0?.6:.1)?'1':'0'));
      setA(post,'fill',mix([226,220,212],[246,190,130],c01(R.w*.9)));const on=a>=.7&&a<1.5;sig.forEach((g,i)=>{const p=c01((a-.7)/.8),vis=on&&R.w*3>i+.25;setA(g,'opacity',vis?((1-p)*c01(R.w)).toFixed(2):'0');tr(g,RX[i],172+p*34);});};
  }else{
    const na=[];for(let i=0;i<9;i++)na.push(ion('na',d));const fa=[];for(let i=0;i<9;i++)fa.push(sv('line',{x1:0,y1:190,x2:0,y2:216,stroke:'#b8645a','stroke-width':3},d));lt(d,'Muskelfasern',560,212,'middle');
    sv('path',{d:'M506 116a12 12 0 1 0 9 8l-9 2Z',fill:'#b9c7d1',stroke:MUT,'stroke-width':1.4},d);lt(d,'Acetylcholinesterase',560,158,'middle',512,132,13);setLeg([['ach','Acetylcholin'],['ca','Calcium (Ca²⁺)'],['na','Natrium (Na⁺)']]);
    extra=a=>{const o=a>=.66&&a<1.05;rec.forEach(r=>{tr(r[0],o?-4:0,0);tr(r[1],o?4:0,0);});na.forEach((g,i)=>{const p=frac((a-.66)*2.4+(i%3)/3);setA(g,'opacity',o?Math.min(1,(1-p)*3).toFixed(2):'0');tr(g,RX[i%3],112+p*72);});const k=kraft;fa.forEach((l,i)=>tr(l,lerp(230+i*24,266+i*15,k),0));setA(post,'fill',mix([240,206,198],[232,150,120],k));};
  }
  const chip=setChips(da?['Signal kommt an','Ca²⁺-Einstrom','Ausschüttung','Bindung','Rücktransport und Abbau']:['Signal kommt an','Ca²⁺-Einstrom','Ausschüttung','Bindung, Na⁺-Einstrom','Abbau']);
  return()=>{const a=T-(da?dopaT:achT)+.02,voll=da?c01(R.D/1.15):1,co=a>=0&&a<.35&&(!da||R.n>.03||R.D>.1);
    setA(pre,'fill',a>=0&&a<.3?'#f6c896':FILL);ca.forEach(c=>{tr(c[0],co?-4:0,0);tr(c[1],co?4:0,0);});caI.forEach((g,i)=>{const p=c01(a/.35-(i>1?.2:0));setA(g,'opacity',co?(1-p*.5).toFixed(2):'0');tr(g,(i%2?440:200)+(i>1?8:-8)*p,122-p*60);});
    const nv=Math.round(18*voll);ves.forEach((v,i)=>{let x=v.x,y=v.y,sc=1,op=1;if(v.f&&a>=.12){if(a<.35){const p=ease((a-.12)/.23);x=lerp(v.x,v.f,p);y=lerp(v.y,84,p);}else if(a<.5){x=v.f;y=84;sc=1-(a-.35)/.15;}else if(a<1.5)op=0;else if(a<1.9)op=(a-1.5)/.4;}setA(v.g,'opacity',(op*(da?lerp(.35,1,voll):1)).toFixed(2));setA(v.g,'transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+') scale('+Math.max(.05,sc).toFixed(2)+')');v.k.forEach((q,j)=>setA(q,'opacity',(j*6+(i*5)%6)<nv?'1':'0'));});
    const m=Math.round(15*voll),lang=da&&S.mao?.5:0;trs.forEach((g,i)=>{if(i>=m||a<.42||a>1.5+lang){setA(g,'opacity','0');return;}const s=i%3,fx=RX[s],j1=((i*37)%17)-8,j2=((i*53)%23)-11;const zu=da&&R.block>(s===0?.6:.1);let x,y,o=1;const yb=zu?113:125;
      if(a<.68){const p=ease((a-.42)/.26);x=lerp(fx+j1*.4,fx+j2*(zu?1.6:.6),p);y=lerp(102,yb,p);}else if(a<1.05+lang){x=fx+j2*(zu?1.6:.6)+Math.sin(T*20+i)*1.2;y=yb;}else{const p=ease((a-1.05-lang)/.45);const x0=fx+j2*(zu?1.6:.6);if(da){if(i%3){x=lerp(x0,148,p);y=lerp(yb,98,p);}else{x=lerp(x0,504,p);y=lerp(yb,124,p);}o=p>.85?(1-p)/.15:1;}else{x=x0+j1*p*2;y=yb-p*8;o=1-p;}}
      setA(g,'opacity',o.toFixed(2));tr(g,x,y);});
    extra(a);chip(a<0?-1:a<.1?0:a<.38?1:a<.66?2:a<1.05?3:a<1.6?4:-1);};
}
function luZelle(d){
  sv('rect',{width:640,height:230,fill:'#f3ece6'},d);
  const z=sv('path',{d:'M60 60C90 20 200 8 300 18C380 24 420 60 470 78L640 92L640 138L470 150C420 168 380 208 300 214C190 220 84 208 58 168C40 140 40 90 60 60Z',fill:'#efdcc0',stroke:OUT,'stroke-width':3},d);
  sv('ellipse',{cx:150,cy:112,rx:52,ry:44,fill:'#f7ead2',stroke:'#a8835a','stroke-width':2},d);sv('circle',{cx:160,cy:104,r:11,fill:'#a8835a'},d);lt(d,'Zellkern',150,146);
  const r=rng(77),mel=[];for(let i=0;i<46;i++){const t=r()*6.28,q=.62+r()*.33;const x=235+Math.cos(t)*170*q,y=114+Math.sin(t)*88*q;if(Math.hypot((x-150)/60,(y-112)/52)<1||(x>215&&x<470&&Math.abs(y-88)<26))continue;mel.push(sv('circle',{cx:x,cy:y,r:3.5+r()*3,fill:'#3b2620'},d));}
  const lb=[[300,176,17],[372,166,12],[232,186,11]].map(q=>{const g=sv('g',{opacity:0},d);sv('circle',{cx:q[0],cy:q[1],r:q[2],fill:'#f3c3ca',stroke:'#fff','stroke-width':3},g);sv('circle',{cx:q[0],cy:q[1],r:q[2]*.55,fill:'#b5495c'},g);return g;});
  const tx=(x,t)=>{sv('rect',{x:x-38,y:70,width:76,height:26,rx:9,fill:'#fff',stroke:'#8a7a5a','stroke-width':1.2},d);st({x:x,y:88,'text-anchor':'middle','font-size':13.5,fill:INK},t,d);};
  tx(256,'Tyrosin');tx(350,'Levodopa');tx(444,'Dopamin');[[295,311],[389,405]].forEach(q=>sv('path',{d:'M'+q[0]+' 83H'+q[1]+'m-5 -5l5 5l-5 5',fill:'none',stroke:INK,'stroke-width':2},d));
  lt(d,'Neuromelanin',70,224,'middle',100,186);const ll=sv('g',{opacity:0},d);lt(ll,'Lewy-Körperchen',470,212,'middle',318,182);lt(d,'Axon zum Striatum',560,176,'middle',560,140);
  const v=[0,1,2,3,4,5].map(()=>{const g=sv('g',{},d);sv('circle',{r:9,fill:'#fff',stroke:'#8a7a5a','stroke-width':1.6},g);[[-3,2],[3,2],[0,-3]].forEach(q=>sv('circle',{cx:q[0],cy:q[1],r:2.5,fill:'#f39a1f',stroke:'#7a4300','stroke-width':.6},g));return g;});
  setChips([]);const L=$('lupeLeg');L.textContent='';h('span',null,'Eine Nervenzelle der Substantia nigra: Sie baut Dopamin und schickt es in Vesikeln ins Axon.',L);
  return()=>{const n=R.n;setA(z,'fill',mix([214,205,196],[239,220,192],c01(n*1.5)));mel.forEach((e,i)=>setA(e,'opacity',i<8+n*40?'1':'0'));const k=R.A.lewy&&R.A.id!=='gesund'?c01((.95-n)*2):0;lb.forEach((g,i)=>setA(g,'opacity',c01(k*3-i).toFixed(2)));setA(ll,'opacity',k>.2?'1':'0');
    const m=Math.round(6*c01(R.nat));v.forEach((g,i)=>{const p=frac(T*.22+i/6);setA(g,'opacity',i<m?'1':'0');tr(g,lerp(470,650,p),lerp(100,114,p)+Math.sin(i*4)*7);});};
}
/* =====================================================================
   6. Bewegungsschleife: Ablauf in acht Schritten
   ===================================================================== */
const KSCHR=['Wunsch','Dopamin','Striatum','Bremse','Antrieb','Befehl','Muskel','Takt','Halten','Ruhe'];let kChip=null,halt=99;
/* Mangel verzögert das Lösen der Bremse */
function plan(br){const d=1.1*br;return[0,.8,2.2,2.9,3.7+d,4.5+d,5.6+d,8.3+d].concat(Math.max(R.s.tremor,R.s.rigor,R.s.dysk)>.15?[11.6+d,14.6+d,18.4+d]:[10+d,11.2+d,12.4+d]);}
function schritt(z,P){let i=0;while(i<9&&z>=P[i+1])i++;return i;}
/* Ruhe: Jede Pallidum-Zelle macht kurze Pausen. Versetzt = Bremse hält; im Gleichtakt = Bremse rutscht auf */
const TKT=1.5,PAU=.42,VERS=[0,.43,.14,.71,.29,.86,.57];
function zittert(s){return s.tremor>.15&&s.tremor>=s.rigor*.75;}
function gleich(z,P,tre){return tre>.15?ease((z-P[7]-.3)/(P[8]-P[7]-.7)):0;}
function pause(ph){return ph<PAU?Math.sin(Math.PI*ph/PAU):0;}
/* Zustand der Schleife zu einem Zeitpunkt: Striatum an, Bremse zu (0..1), Rad, Rinde */
function lage(z,P,w,M,dy,tre){
  const an=(a,b)=>ease((z-a)/(b-a)),akt=an(P[2],P[2]+.5)*(1-an(P[7]-.5,P[7]+.2)),frei=akt*an(P[3]+.15,P[4])*(1-M)+dy*.5;
  const sy=gleich(z,P,tre),ph=frac(T/TKT),puls=pause(ph)*sy*sy*sy,zit=puls*(.7+.25*tre),nach=sy>.9&&ph>.16&&ph<.62?(ph-.16)/.46:-1;
  const zel=VERS.map(v=>1-pause(frac(T/TKT+v*(1-sy)))*1.0-frei*.8);
  return{zel:zel,sy:sy,str:akt*c01(w),bremse:c01(1-frei-zit),rad:(frei+zit)*(1+dy),
    wunsch:z<P[1]?z/P[1]:-1,sp:z>=P[3]-.45&&z<P[3]+.35?(z-P[3]+.45)/.8:-1,spk:c01(w)*(1-.6*M),
    tr:z>=P[4]&&z<P[7]-.3?frac((z-P[4])*1.3):nach,trk:nach>=0?.4:frei,rinde:Math.max(nach>.4?.6*Math.sin(Math.PI*(nach-.4)/.6):0,z<P[1]?.5*Math.sin(Math.PI*z/P[1]):0,frei*an(P[4]+.3,P[5]))};
}
function schleife(g,mit){
  const T2=(x,y,t)=>st({x:x,y:y,'text-anchor':'middle','font-size':20,'font-weight':600,fill:INK},t,g);
  const W=mkPath([[338,140],[300,184],[200,196],[40,196],[-30,180],[-50,158]]),SP=mkPath([[-18,112],[-6,104],[10,98]]);
  sv('path',{d:kurve(W.pts),fill:'none',stroke:'#7fa9ab','stroke-width':4,'stroke-dasharray':'8 6'},g);
  const spl=sv('path',{d:kurve(SP.pts),fill:'none',stroke:MUT,'stroke-width':6,'stroke-linecap':'round'},g);
  let zelle=null,ha=null;if(mit){ha=sv('ellipse',{cx:-56,cy:118,rx:54,ry:48,fill:'#ff9d2e',opacity:0},g);zelle=sv('ellipse',{cx:-56,cy:118,rx:38,ry:32,stroke:OUT,'stroke-width':2.4},g);T2(-62,70,'Striatum');}
  // Thalamus als Rad
  sv('circle',{cx:226,cy:104,r:48,fill:'#fff',stroke:'#c7d9c3','stroke-width':2},g);const rad=sv('g',{},g);sv('circle',{r:41,fill:'none',stroke:'#5f9a56','stroke-width':11},rad);for(let i=0;i<6;i++)sv('path',{d:'M0 -9V-37',stroke:'#5f9a56','stroke-width':7,transform:'rotate('+i*60+')'},rad);sv('circle',{r:10,fill:'#3f7338'},rad);sv('circle',{cy:-41,r:5.5,fill:'#fff'},rad);
  T2(226,178,'Thalamus');
  // Pallidum als Bremse: Bügel mit zwei Backen
  const bue=sv('path',{fill:'none',stroke:'#8a5a2a','stroke-width':8,'stroke-linejoin':'round','stroke-linecap':'round'},g),ba=[0,1].map(()=>sv('path',{stroke:'#7d1f16','stroke-width':2,'stroke-linejoin':'round'},g));
  const pb=sv('rect',{x:10,y:40,width:108,height:126,rx:12,fill:'#f7dfae',stroke:'#8f6f61','stroke-width':1.6},g);T2(64,64,'Pallidum');
  const zl=[[32,92],[64,86],[96,92],[42,120],[84,120],[34,148],[92,148]].map(p=>{const q=sv('g',{transform:'translate('+p[0]+' '+p[1]+')'},g);sv('path',{d:'M-15 -3L-8 -5M15 2L8 4M-3 13L-2 8M4 -13L2 -8',stroke:'#8a5a2a','stroke-width':2.2,'stroke-linecap':'round'},q);return sv('circle',{r:9,stroke:'#7d1f16','stroke-width':1.8},q);});
  // Hirnrinde
  const li=sv('path',{d:'M292 106H314',fill:'none',stroke:'#2e8b57','stroke-linecap':'round'},g),lp=sv('path',{d:'M308 95L323 106L308 117Z',fill:'#2e8b57'},g);
  const sch=sv('ellipse',{cx:366,cy:102,rx:60,ry:50,fill:'#ffd23e',opacity:0},g),ri=sv('path',{d:'M326 112C318 92 328 72 346 72C354 58 380 56 390 68C408 66 418 84 410 98C418 116 404 134 386 130C374 142 352 140 346 130C334 132 328 124 326 112Z',stroke:'#8f6f61','stroke-width':2.2},g);sv('path',{d:'M342 86C352 80 356 92 366 86S384 78 392 88M338 108C348 102 354 114 364 108S386 100 398 108M354 124C362 118 370 126 380 118',fill:'none',stroke:'#8f6f61','stroke-width':2,'stroke-linecap':'round'},g);T2(358,48,'Hirnrinde');
  const pw=sv('circle',{r:9,fill:'#2a6f73',stroke:'#fff','stroke-width':2.4,opacity:0},g),ps=sv('circle',{r:8,fill:'#5b6a74',stroke:'#fff','stroke-width':2.2,opacity:0},g),pt=[0,1].map(()=>sv('circle',{r:7,fill:'#2e8b57',stroke:'#fff','stroke-width':2,opacity:0},g));
  let ang=0,l=T;
  return o=>{const dt=clamp(T-l,0,.1);l=T;ang+=o.rad*dt*420;setA(rad,'transform','translate(226 104) rotate('+(ang%360).toFixed(1)+')');
    const sp=lerp(15,0,o.bremse),xl=178-sp,xr=274+sp,f=v=>v.toFixed(1);setA(ba[0],'d','M'+f(xl-14)+' 78H'+f(xl+5)+'Q'+f(xl-3)+' 104 '+f(xl+5)+' 130H'+f(xl-14)+'Z');setA(ba[1],'d','M'+f(xr+14)+' 78H'+f(xr-5)+'Q'+f(xr+3)+' 104 '+f(xr-5)+' 130H'+f(xr+14)+'Z');
    const bf=mix([226,196,170],[200,46,32],o.bremse);ba.forEach(e=>setA(e,'fill',bf));setA(bue,'d','M118 60H'+f(xl-9)+'M'+f(xl-9)+' 80V44Q'+f(xl-9)+' 36 '+f(xl)+' 36H'+f(xr)+'Q'+f(xr+9)+' 36 '+f(xr+9)+' 44V80');
    zl.forEach((e,i)=>setA(e,'fill',mix([255,250,240],[200,46,32],o.zel[i])));setA(pb,'stroke-width',o.sy>.9?'4':'1.6');setA(pb,'stroke',o.sy>.9?'#c0392b':'#8f6f61');
    const k=c01(o.trk);setA(li,'stroke-width',clamp(2+9*o.trk,2,13).toFixed(1));setA(li,'opacity',(.25+.75*k).toFixed(2));setA(lp,'opacity',(.25+.75*k).toFixed(2));setA(spl,'opacity',(.3+.7*o.str).toFixed(2));
    setA(sch,'opacity',(c01(o.rinde)*.8).toFixed(2));setA(ri,'fill',mix([226,208,200],[255,190,120],o.rinde));
    if(o.wunsch>=0){const q=along(W,o.wunsch);setA(pw,'opacity','1');tr(pw,q[0],q[1]);}else setA(pw,'opacity','0');
    if(o.sp>=0&&o.spk>.12){const q=along(SP,o.sp);setA(ps,'opacity','1');tr(ps,q[0],q[1],' scale('+(.55+.6*o.spk).toFixed(2)+')');}else setA(ps,'opacity','0');
    pt.forEach((e,i)=>{const on=o.tr>=0&&o.trk>.08+i*.45;setA(e,'opacity',on?'1':'0');if(on)tr(e,lerp(284,336,frac(o.tr+i*.5)),106,' scale('+(.6+.5*k).toFixed(2)+')');});
    if(mit){setA(ha,'opacity',(o.str*.6).toFixed(2));setA(zelle,'fill',mix([232,222,212],[255,170,82],.1+.9*o.str));}};
}
function kSatz(i){const s=R.s,M=s.brady,dy=s.dysk>.12;
  if(i===0)return 'Die Hirnrinde will eine Bewegung und fragt beim Striatum an.'+(zittert(s)?' Das stört den Gleichtakt, das Zittern lässt nach.':'');
  if(i===1)return S.ld&&S.zeit<3&&R.n<.6?'Wenige Nigra-Zellen schicken Dopamin. Aus Levodopa entsteht zusätzliches.':R.nat>.85?'Die Substantia nigra schickt viel Dopamin durch das Axon zum Striatum.':R.nat>.66?'Es sind weniger Zellen, aber das Dopamin reicht noch.':R.n>0?'Viele Nigra-Zellen fehlen. Es kommt nur wenig Dopamin an.':'Es gibt keine Nigra-Zellen mehr. Es kommt kein Dopamin an.';
  if(i===2)return R.block>.1?'Dopamin ist da, aber Rezeptoren sind besetzt. Die Striatum-Zelle reagiert kaum.':R.rec<.6?'Die Striatum-Zellen selbst sind geschädigt und reagieren kaum.':R.w>=.68?'Dopamin bindet an die Rezeptoren. Die Striatum-Zelle wird aktiv.':S.ag?'Der Dopaminagonist hilft mit, aber die Zelle wird nur schwach aktiv.':'Zu wenig Dopamin: Die Striatum-Zelle wird nur schwach aktiv.';
  if(i===3)return dy?'Die Bremse löst sich zu weit.':M<.12?'Das Striatum hemmt das Pallidum: Die Bremse geht auf.':R.A.bahn&&R.w>=.6?'Hier ist die Leitung geschädigt: Die Bremse geht trotz Dopamin nur halb auf.':M<.35?'Das Pallidum wird etwas zu wenig gehemmt: Die Bremse geht nicht ganz auf.':M<.7?'Das Pallidum wird zu wenig gehemmt: Die Bremse geht spät und nur ein Stück auf.':'Das Pallidum wird kaum gehemmt: Die Bremse bleibt fast ganz zu.';
  if(i===4)return dy?'Der Thalamus läuft zu schnell und treibt die Hirnrinde zu stark an.':M<.12?'Der Thalamus läuft frei und treibt die Hirnrinde an.':M<.35?'Der Thalamus läuft etwas langsamer. Der Antrieb reicht noch.':M<.7?'Der Thalamus läuft langsam. Die Hirnrinde bekommt wenig Antrieb.':'Der Thalamus steht fast still. Die Hirnrinde bekommt kaum Antrieb.';
  if(i===5)return s.brady>=.93?'Es geht kein Befehl zum Rückenmark.':s.brady>=.35?'Die Hirnrinde schickt nur wenige Befehle zum Rückenmark.':s.brady>=.12?'Die Hirnrinde schickt etwas weniger Befehle zum Rückenmark.':'Die Hirnrinde schickt kräftige Befehle zum Rückenmark.';
  if(i===6)return s.brady>=.93?'Nerv und Muskel sind gesund, bekommen aber keinen Befehl: Akinese.':s.brady>=.35?'Der Muskel zieht sich spät und schwach zusammen: Bradykinese.':s.brady>=.12?'Der Muskel arbeitet, aber etwas langsamer als gesund.':'Das motorische Neuron aktiviert den Muskel. Die Bewegung gelingt.';
  if(zittert(s))return i===7?'Rot = Zelle hält die Bremse fest. Sonst machen die Zellen abwechselnd Pause. Fehlt die Dopamin-Wirkung, geraten sie in den Gleichtakt.':i===8?'Machen alle gleichzeitig Pause, hält niemand mehr fest: Die Bremse rutscht kurz auf, dann greift sie wieder. So stottert sie.':'Bei jedem Aufrutschen geht ein kleiner, ungewollter Befehl hinaus. Der Muskel zuckt im Takt: Ruhetremor.';
  if(i===7)return 'Rot = Zelle hält die Bremse fest. Die Zellen machen abwechselnd Pause, einige halten immer fest.';
  if(i===8)return dy?'Die Bremse sitzt zu locker.':s.rigor>.15?'Die Bremse stottert hier nicht, deshalb gibt es kein Zittern.':'Die Bremse hält gleichmäßig und stottert nicht.';
  return s.rigor>.15?'Die Grundspannung ist zu hoch eingestellt: Der Muskel bekommt auch in Ruhe dauernd Befehle und bleibt steif. Das ist Rigor.':dy?'Der Muskel soll ruhen, bekommt aber ungeplante Befehle: Dyskinesien.':'Es geht kein Befehl hinaus. Der Muskel ruht.';}
function luSchleife(d){d.setAttribute('viewBox','0 0 1130 262');const t=(x,z,c)=>st({x:x,y:22,'font-size':22,'font-weight':700,fill:c},z,d);
  [0,570].forEach(x=>sv('rect',{x:x+3,y:32,width:554,height:226,rx:16,fill:'#eef4ee'},d));t(14,'gesund','#2e8b57');t(584,'jetzt eingestellt','#c0392b');
  const a=schleife(sv('g',{transform:'translate(122 40)'},d),true),b=schleife(sv('g',{transform:'translate(692 40)'},d),true),P0=plan(0);
  return()=>{const P=plan(R.s.brady),i=schritt(zyk,P),z0=lerp(P0[i],P0[i+1],c01((zyk-P[i])/(P[i+1]-P[i])));a(lage(z0,P0,1,0,0,0));b(lage(zyk,P,R.w,R.s.brady,R.s.dysk,zittert(R.s)?R.s.tremor:0));};}
function neuWahl(){const L=S.big==='neuron'?S.lupe:'',row=L===''?0:(L==='node'||L==='ach'?2:1);const vb=row===0?'0 0 1000 600':row===1?'0 0 1000 276':'0 300 1000 288';[NE.a,NE.b].forEach(e=>e.setAttribute('viewBox',vb));$('pKette').className='pane'+(row?' reihe':'')+(L==='loop'?' loop':'');NE.pl.hidden=row===0;
  const er=S.big==='neuron'&&(L===''||L==='loop');$('kErkl').hidden=!er;kChip=null;if(!er&&S.schritt)schrittAus();
  $('phases').textContent='';if(row)buildLupe();else{NE.lu=null;$('lupeLeg').textContent='';legKette();}
  if(er)kChip=setChips(KSCHR.map((t,i)=>(i+1)+' '+t));if(L==='loop')$('lupeLeg').textContent='';}
/* Schritt für Schritt: hält am Ende jedes Schritts an */
function schrittUI(){$('btnSchritt').setAttribute('aria-pressed',S.schritt?'true':'false');$('btnWeiter').hidden=!S.schritt;}
function schrittAus(){S.schritt=false;halt=99;schrittUI();}
function schrittAn(){S.schritt=true;zyk=0;vz=0;bef=0;halt=0;VO.length=0;schrittUI();}
function schrittWeiter(){if(halt>=9){zyk=0;vz=0;bef=0;halt=0;}else{const P=plan(R.s.brady);halt++;zyk=Math.max(zyk,P[halt]-.001);}}
function neuLauf(dt){/* in Ruhe läuft der Takt beim Anhalten weiter */if(S.schritt&&zyk>=plan(R.s.brady)[halt+1]-.04){if(halt>=7)neuStep(dt,true);return;}neuStep(dt);}
/* =====================================================================
   7. Grafik 3: Mensch
   ===================================================================== */
const ME={};let mt=0,gph=0,boden=0,lastFx=null,lastFuss=0,frz=0,frzT=0,schrittZ=1,aktT=0;
const GR=604,OBL=120,UNT=116,KN=17,RUM=162;
const HAUT='#ead7c3',HAUT2='#d3bda7',KONT='#8c6d58';
/* Umrisslinie um eine geknickte Mittellinie: Profile = Abstand nach vorn und hinten */
function glied(a,b,c,vo,hi){const P=[];const n=8;const da=[b[0]-a[0],b[1]-a[1]],dc=[c[0]-b[0],c[1]-b[1]],la=Math.hypot(da[0],da[1]),lc=Math.hypot(dc[0],dc[1]);const na=[da[1]/la,-da[0]/la],nc=[dc[1]/lc,-dc[0]/lc];
  const F=[],B=[];for(let i=0;i<=2*n;i++){const t=i/n;const p=t<=1?[a[0]+da[0]*t,a[1]+da[1]*t]:[b[0]+dc[0]*(t-1),b[1]+dc[1]*(t-1)];const m=c01((t-.72)/.56),nx=lerp(na[0],nc[0],m),ny=lerp(na[1],nc[1],m),l=Math.hypot(nx,ny)||1;const f=prof(vo,t/2),g=prof(hi,t/2);F.push([p[0]+nx/l*f,p[1]+ny/l*f]);B.push([p[0]-nx/l*g,p[1]-ny/l*g]);P.push(p);}
  return{d:kurve(F.concat(B.reverse()),true),m:kurve(P)};}
function prof(l,t){for(let i=1;i<l.length;i++)if(t<=l[i][0]){const a=l[i-1],b=l[i];return lerp(a[1],b[1],ease((t-a[0])/(b[0]-a[0])));}return l[l.length-1][1];}
const BV=[[0,10],[.07,23],[.18,26],[.42,16],[.5,15],[.58,12],[.72,11],[1,8]],BH=[[0,10],[.06,24],[.14,25],[.42,14],[.5,12],[.62,20],[.78,13],[1,8]];
const AV=[[0,5],[.05,11],[.2,13],[.44,10],[.5,9],[.62,10],[1,6.5]],AH=[[0,5],[.05,11],[.2,12],[.44,9],[.5,10],[.62,9.5],[1,6.5]];
const RV=[[0,10],[.05,20],[.12,26],[.3,25],[.5,25],[.72,31],[.86,25],[.95,13],[1,11]],RH=[[0,10],[.05,23],[.12,29],[.28,20],[.5,20],[.7,27],[.86,25],[.95,15],[1,12]];
const KOPF='M-13 14C-15 4 -18 -2 -23 -9C-32 -20 -36 -36 -31 -51C-24 -70 -4 -79 14 -76C29 -73 37 -62 37 -48C37 -43 35 -41 35.5 -38C37 -32 43 -26 44 -22C44 -19 40 -18 38 -17C38 -14 40 -13 39.5 -11C39 -9 37 -9 36.5 -8C38 -6 38 -4 36 -2C35 1 37 4 34 8C31 12 24 13 17 12C13 13 11 16 11 20Z';
function buildMensch(){
  const p=$('pMensch');const s=ME.s=sv('svg',{viewBox:'0 0 760 640',role:'img','aria-label':'Mensch von der Seite mit Symptomen'},p);
  const d=sv('defs',{},s);const g=sv('linearGradient',{id:'hg',x1:0,y1:0,x2:1,y2:0},d);sv('stop',{offset:0,'stop-color':'#dcc6b0'},g);sv('stop',{offset:.6,'stop-color':'#efdfce'},g);sv('stop',{offset:1,'stop-color':'#e6d1bc'},g);
  sv('rect',{x:150,y:GR+1,width:460,height:26,rx:4,fill:'#efe9de'},s);sv('line',{x1:150,y1:GR+1,x2:610,y2:GR+1,stroke:'#b9ad9a','stroke-width':2},s);ME.fl=[];for(let i=0;i<8;i++)ME.fl.push(sv('path',{d:'M0 '+(GR+2)+'l-14 24',stroke:'#cfc4b1','stroke-width':2},s));
  ME.stuhl=sv('g',{},s);sv('path',{d:'M262 300V'+GR+'M262 470H372V'+GR,fill:'none',stroke:'#7a8a94','stroke-width':9,'stroke-linejoin':'round','stroke-linecap':'round'},ME.stuhl);sv('rect',{x:258,y:456,width:122,height:17,rx:7,fill:'#5b6a74'},ME.stuhl);sv('rect',{x:251,y:290,width:15,height:120,rx:7,fill:'#5b6a74'},ME.stuhl);
  ME.fern=sv('g',{},s);const mk=(par,f)=>{const o={k:sv('path',{fill:'none',stroke:KONT,'stroke-width':4.4,'stroke-linejoin':'round'},par)};o.f=sv('path',{fill:f},par);return o;};
  ME.aF=mk(ME.fern,HAUT2);ME.hF=hand(ME.fern,HAUT2);ME.bF=mk(ME.fern,HAUT2);ME.fF=fuss(ME.fern,HAUT2);
  ME.tisch=sv('g',{},s);sv('rect',{x:440,y:400,width:112,height:11,rx:4,fill:'#a8835a'},ME.tisch);sv('path',{d:'M540 411V'+GR,stroke:'#a8835a','stroke-width':10},ME.tisch);
  ME.kontur=sv('g',{},s);ME.fl2=sv('g',{},s);
  const kk=()=>sv('path',{fill:'none',stroke:KONT,'stroke-width':4.4,'stroke-linejoin':'round'},ME.kontur),ff=()=>sv('path',{fill:'url(#hg)'},ME.fl2);
  ME.kF=[kk(),kk()];ME.fuK=sv('g',{},ME.kontur);ME.kopK=sv('path',{d:KOPF,fill:'none',stroke:KONT,'stroke-width':4.4},ME.kontur);
  ME.fN=fuss(ME.fl2,HAUT);ME.fi=[ff(),ff()];
  ME.kop=sv('g',{},ME.fl2);sv('path',{d:KOPF,fill:'#ecdac7'},ME.kop);
  // Gehirn, Rückenmark, Organe
  ME.in=sv('g',{},s);ME.darm=sv('path',{fill:'none',stroke:'#c98f7c','stroke-width':6,'stroke-linecap':'round',opacity:.55},ME.in);ME.bla=sv('ellipse',{rx:9,ry:7.5,fill:'#e8cf6f',stroke:'#a88b2a','stroke-width':1.4,opacity:.8},ME.in);ME.hrz=sv('path',{d:'M0 8C-10 0 -9 -9 -3 -8C-1 -8 0 -6 0 -5C1 -8 8 -10 9 -3C9 2 4 6 0 8Z',fill:'#c4574a',opacity:.75},ME.in);
  ME.rm=sv('path',{fill:'none',stroke:'#d9b13b','stroke-width':4.2,'stroke-linecap':'round'},ME.in);ME.nerv=[0,1].map(()=>sv('path',{fill:'none',stroke:'#d9b13b','stroke-width':2,opacity:.85},ME.in));
  sv('path',{d:'M-24 -38C-27 -54 -12 -68 6 -68C22 -68 31 -58 29 -47C28 -39 18 -36 8 -36C4 -32 -2 -29 -8 -29C-18 -27 -23 -31 -24 -38Z',fill:'#dfb8ab',stroke:'#a8705f','stroke-width':1.4},ME.kop);sv('path',{d:'M-14 -60C-8 -56 -6 -62 0 -58M4 -64C8 -58 14 -62 18 -56M-20 -48C-12 -50 -10 -44 -2 -47M4 -48C10 -52 16 -46 23 -50',fill:'none',stroke:'#a8705f','stroke-width':1.3},ME.kop);sv('path',{d:'M-20 -28C-14 -34 -4 -31 -6 -25C-9 -19 -20 -21 -20 -28Z',fill:'#c79786',stroke:'#a8705f','stroke-width':1.1},ME.kop);sv('path',{d:'M-1 -37C2 -30 -1 -20 -5 -8',fill:'none',stroke:'#e3c98f','stroke-width':6,'stroke-linecap':'round'},ME.kop);
  ME.sn=sv('circle',{cx:1,cy:-34,r:3.4,fill:'#2b1a16',stroke:'#fff','stroke-width':1},ME.kop);ME.stri=sv('ellipse',{cx:9,cy:-48,rx:7,ry:4.6,fill:'#f39a1f',stroke:'#a8705f','stroke-width':.8},ME.kop);
  ME.aug=sv('path',{d:'M24 -31C28 -34 32 -33 34 -31',fill:'none',stroke:'#5a4236','stroke-width':1.8,'stroke-linecap':'round'},ME.kop);ME.pup=sv('circle',{cx:31,cy:-29.5,r:2.2,fill:'#33241c'},ME.kop);sv('path',{d:'M22 -40C26 -43 31 -43 35 -41',fill:'none',stroke:'#8c7466','stroke-width':2.2,'stroke-linecap':'round'},ME.kop);ME.mu=sv('path',{fill:'none',stroke:'#a05a4c','stroke-width':2,'stroke-linecap':'round'},ME.kop);sv('path',{d:'M-9 -23C-3 -28 1 -22 -3 -16C-5 -12 -8 -13 -8 -17',fill:'#ecdac7',stroke:KONT,'stroke-width':1.7},ME.kop);
  ME.rig=[0,1,2].map(()=>sv('path',{fill:'none',stroke:'#c0392b','stroke-linecap':'round',opacity:0},s));
  ME.tasse=sv('g',{},s);sv('path',{d:'M-9 -20H9L7 0H-7Z',fill:'#2a6f73',stroke:'#174b4e','stroke-width':1.5},ME.tasse);sv('path',{d:'M9 -16C18 -17 17 -5 8 -6',fill:'none',stroke:'#174b4e','stroke-width':2.4},ME.tasse);
  ME.aN={k:sv('path',{fill:'none',stroke:KONT,'stroke-width':4.4,'stroke-linejoin':'round'},s),f:sv('path',{fill:'url(#hg)'},s)};ME.rig.push(sv('path',{fill:'none',stroke:'#c0392b','stroke-linecap':'round',opacity:0},s));ME.hN=hand(s,HAUT);
  ME.zit=[0,1,2,3].map(()=>sv('path',{fill:'none',stroke:'#c0392b','stroke-width':2.4,'stroke-linecap':'round',opacity:0},s));
  ME.L=sv('g',{},s);ME.lab={};
  SYM.forEach(y=>{const re=y.s==='r';const e=sv('g',{role:'button',tabindex:0,'aria-label':y.n+': Erklärung öffnen',style:'cursor:pointer'},ME.L);const o={y:y,g:e,l:sv('path',{fill:'none',stroke:KFARB[y.k],'stroke-width':1.3,opacity:.65},e),d:y.k==='k'?sv('rect',{x:-6,y:-6,width:12,height:12,rx:2,transform:'rotate(45)',fill:KFARB[y.k],stroke:'#fff','stroke-width':1.6}):sv('circle',{r:y.k==='m'?5.6:5,fill:KFARB[y.k],stroke:'#fff','stroke-width':1.6})};
    const dg=sv('g',{},e);dg.appendChild(o.d);o.d=dg;o.t=sv('g',{class:'lab'},e);sv('rect',{x:re?-8:-200,y:-17,width:208,height:34,fill:'transparent'},o.t);const worte=y.n;const br=breche(worte);br.forEach((z,i)=>st({x:0,y:(br.length===1?5.5:-3.5+i*18),'text-anchor':re?'start':'end','font-size':18.5,'font-weight':y.k==='k'?700:500,fill:KFARB[y.k]},z,o.t));o.zl=br.length;
    const f=ev=>{ev.stopPropagation();if(S.big!=='koerper')setBig('koerper');zeigSym(y.id);};e.addEventListener('click',f);e.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();f(ev);}});ME.lab[y.id]=o;});
  const lg=$('menschLeg');[['k','Kardinalsymptom'],['m','Bewegung'],['v','nicht-motorisch'],['n','Nebenwirkung / zu viel']].forEach(q=>{const e=h('span',null,null,lg),v=sv('svg',{width:13,height:13,viewBox:'-7 -7 14 14','aria-hidden':'true'},e);if(q[0]==='k')sv('rect',{x:-4,y:-4,width:8,height:8,transform:'rotate(45)',fill:KFARB.k},v);else sv('circle',{r:4.6,fill:KFARB[q[0]]},v);h('span',null,q[1],e);});
}
function breche(t){if(t.length<20)return[t];const w=t.split(' ');let a='';while(w.length&&(a+' '+w[0]).length<=Math.max(18,t.length*.62))a+=(a?' ':'')+w.shift();return w.length?[a,w.join(' ')]:[a];}
function fuss(p,f){const g=sv('g',{},p);const d='M-9 -9C-13 0 -15 6 -14 13C-13 17 -8 17 -2 17H36C42 17 43 11 38 7C28 3 17 1 10 -9Z';sv('path',{d:d,fill:f,stroke:KONT,'stroke-width':4.4,'stroke-linejoin':'round','paint-order':'stroke'},g);return g;}
function hand(p,f){const g=sv('g',{},p);sv('path',{d:'M-6.5 -4C-9 6 -10 14 -8 22C-7 30 -4 37 1 38C6 38 8 32 8 25C9 18 9 6 6.5 -4Z',fill:f,stroke:KONT,'stroke-width':4.4,'stroke-linejoin':'round','paint-order':'stroke'},g);sv('path',{d:'M6 4C12 8 14 17 12 24C10 28 7 25 7 20L4 12Z',fill:f,stroke:KONT,'stroke-width':3.6,'stroke-linejoin':'round','paint-order':'stroke'},g);return g;}
const dir=(p,a,l)=>[p[0]+Math.sin(a)*l,p[1]+Math.cos(a)*l];
function beinPhase(p,A,K,kb){p=frac(p);let hip,k,f;if(p<.6){const t=p/.6;hip=lerp(A,-A*.85,t);k=kb+.12*Math.sin(Math.PI*t)*K;f=t>.72?-(t-.72)/.28*.62*K:(t<.12?(1-t/.12)*.26*K:0);k+=t>.72?(t-.72)/.28*.5*K:0;}else{const t=(p-.6)/.4;hip=lerp(-A*.85,A,ease(t));k=kb+K*(.5+.55*Math.sin(Math.PI*Math.min(1,t*1.15)))*(1-ease((t-.35)/.65));f=lerp(-.62*K,.26*K,ease(t));}return{hip:hip+kb*.45,k:k,f:f};}
function posen(dt){
  const s=R.s,A=R.A,br=s.brady,as=R.asym;const nah=c01(1+as*.15),fer=c01(1-as*.45);
  const gx=Math.max(s.gang,0),halt=s.haltung,auf=A.aufrecht;const dy=s.dysk;const dk=(f,ph)=>dy*Math.sin(mt*f+ph)*(.6+.4*Math.sin(mt*f*.37+ph*2));
  const P={x:380,bend:.02+.36*halt+(auf?-.03:0)+dk(1.7,0)*.13,kyph:.12+.42*halt,neck:.02+.36*halt+(A.id==='psp'?-.3:0)+dk(2.3,1)*.22};
  let hN,hF;const trem=s.tremor,tr5=Math.sin(mt*31.4),trA=(reduce?.4:1)*trem;let tz=0;
  const armZ=(z)=>{const r=s.rigor*.9+halt*.3;return{sh:.05-.02*z+.12*r*z,el:.2+1.05*r*z};};
  let aN=armZ(nah),aF=armZ(fer);let bN,bF,akt=S.akt;
  aktT+=dt;
  if(akt==='gehen'){
    const freq=lerp(.86,.95,gx)*(1-.25*br*(1-gx));let spd=1,Amp=lerp(.40,.085,gx),K=lerp(1,.16,gx),kb=.05+.30*halt+.1*gx*(auf?0:1);
    if(s.ataxie>.1){Amp*=schrittZ;kb+=.06*Math.sin(mt*2.1)*s.ataxie;P.bend+=.07*Math.sin(mt*1.7)*s.ataxie;}
    if(s.freezing>.12){frzT+=dt;const zykl=lerp(9,5,s.freezing),dauer=.8+2.2*s.freezing;if((frzT%zykl)<dauer){frz=Math.min(1,frz+dt*6);}else frz=Math.max(0,frz-dt*4);}else frz=Math.max(0,frz-dt*4);
    spd=1-frz;const alt=gph;gph+=dt*freq*spd;if(Math.floor(gph*2)!==Math.floor(alt*2))schrittZ=1+(zufall()-.5)*1.1*s.ataxie;
    bN=beinPhase(gph,Amp,K,kb);bF=beinPhase(gph+.5,Amp,K,kb);if(frz>.1){const z=Math.sin(mt*38)*.035*frz;bN.k+=.05*frz+z;bF.k+=.05*frz-z;P.bend+=.06*frz;}
    const sw=.42*(1-c01(R.armSwing*1.25));const swN=sw*(1-c01(R.armSwing*as*.9)),swF=sw;const c=Math.sin(gph*2*Math.PI+Math.PI/2+.25);aN.sh+=-swN*c;aF.sh+=swF*c;aN.el+=.18*swN*(1-c);aF.el+=.18*swF*(1+c);tz=1;
  }else{
    P.sitz=true;P.x=318;P.bend=-.04+.26*halt+dk(1.6,0)*.12;bN={hip:1.5,k:1.5,f:0};bF={hip:1.44,k:1.42,f:0};if(dy>.1){bN.k+=dk(2.2,2)*.35;bF.k+=dk(1.9,.5)*.35;}
    if(akt==='ruhe'){aN={sh:.34,el:.86+.05*s.rigor};aF={sh:.28,el:.88};tz=1;}
    else{const dur=lerp(1.5,4.6,br),zy=dur*2+2.4,z=aktT%zy;let t=z<dur?ease(z/dur):z<dur+.9?1:z<2*dur+.9?1-ease((z-dur-.9)/dur):0;const reich=1-.22*br;aF={sh:.28,el:.88};aN={sh:lerp(.34,1.0,t*reich),el:lerp(.86,.62,t*reich)};if(s.apraxie>.1){aN.sh+=.16*s.apraxie*Math.sin(mt*2.3);aN.el+=.25*s.apraxie*Math.sin(mt*3.1);}tz=lerp(1,.12,c01(t*3));if(z>zy-1)tz=lerp(tz,1,(z-zy+1));}
  }
  if(akt!=='greifen'&&s.apraxie>.1){const z=ease(Math.sin(mt*.7)*1.6-.4);aN.sh+=.55*s.apraxie*z;aN.el+=.5*s.apraxie*z;}
  if(dy>.02){aN.sh+=dk(2.1,.4)*.55;aN.el+=.3*dy+dk(2.7,2)*.6;aF.sh+=dk(1.8,3)*.55;aF.el+=.3*dy+dk(2.4,4)*.6;}
  P.trN=trA*tz*nah;P.trF=trA*tz*c01(1-as*.8);aN.el+=.035*P.trN*tr5;aF.el+=.035*P.trF*tr5;P.wN=(.12+.35*s.rigor*nah)+.3*P.trN*tr5;P.wF=(.12+.35*s.rigor*fer)+.3*P.trF*tr5;
  P.aN=aN;P.aF=aF;P.bN=bN;P.bF=bF;return P;
}
function menschDyn(dt){
  mt+=dt;const P=posen(dt),s=R.s;const klein=S.big&&S.big!=='koerper';
  // Hüfte so hoch, dass der tiefste Fuß den Boden berührt
  const bein=b=>{const kn=dir([0,0],b.hip,OBL),an=dir(kn,b.hip-b.k,UNT);const fa=b.f;const sohle=Math.max(an[1]+Math.cos(fa)*KN+Math.sin(-fa)*36,an[1]+Math.cos(fa)*KN+Math.sin(fa)*13);return{kn:kn,an:an,fa:fa,s:sohle};};
  const n=bein(P.bN),f=bein(P.bF);const hy=P.sitz?GR-Math.max(n.s,f.s):GR-Math.max(n.s,f.s),H=[P.x,hy];
  if(S.akt==='gehen'){const ph=frac(gph),st0=ph<.6?0:1,b=st0?f:n;if(lastFx!=null&&lastFuss===st0)boden+=clamp(b.an[0]-lastFx,-14,14);lastFx=b.an[0];lastFuss=st0;}else lastFx=null;
  ME.fl.forEach((e,i)=>tr(e,150+((i*58+boden)%464+464)%464,0));
  const ab=q=>[H[0]+q[0],H[1]+q[1]];
  const lb=glied(H,ab(n.kn),ab(n.an),BV,BH),fb=glied(H,ab(f.kn),ab(f.an),BV,BH);
  // Rumpf mit gebogener Wirbelsäule
  const m=14,W=[],R0=[[H[0]-Math.sin(P.bend)*9,H[1]+9]];let x=R0[0][0],y=R0[0][1],w=P.bend;for(let i=0;i<=m;i++){const t=i/m;w=P.bend+P.kyph*ease((t-.35)/.65)-.10*Math.sin(Math.PI*c01(t/.55))*(1-s.haltung);W.push([x,y,w,t]);x+=Math.sin(w)*(RUM+22)/m;y-=Math.cos(w)*(RUM+22)/m;}
  const V=[],B=[];W.forEach(q=>{const c=Math.cos(q[2]),z=Math.sin(q[2]);V.push([q[0]+c*prof(RV,q[3]),q[1]+z*prof(RV,q[3])]);B.push([q[0]-c*prof(RH,q[3]),q[1]-z*prof(RH,q[3])]);});
  const rd=kurve(V.concat(B.reverse()),true);const E=W[m],kw=P.neck+E[2]*.55,sch=W[11],SH=[sch[0]-Math.cos(sch[2])*2,sch[1]-Math.sin(sch[2])*2+7];
  const wd=kw*180/Math.PI;const kt='translate('+E[0].toFixed(1)+' '+E[1].toFixed(1)+') rotate('+wd.toFixed(1)+')';
  const arm=(a,ho)=>{const e=dir(SH,a.sh+ (P.sitz?0:-P.bend*.3),94),ha=dir(e,a.sh+(P.sitz?0:-P.bend*.3)+a.el,82);return{e:e,h:ha,w:a.sh+(P.sitz?0:-P.bend*.3)+a.el};};
  const an=arm(P.aN),af=arm(P.aF),gn=glied(SH,an.e,an.h,AV,AH),gf=glied(SH,af.e,af.h,AV,AH);
  const pd=(o,d)=>{setA(o.k,'d',d);setA(o.f,'d',d);};pd(ME.aF,gf.d);pd(ME.bF,fb.d);pd(ME.aN,gn.d);
  const hd=(e,a,wr)=>setA(e,'transform','translate('+a.h[0].toFixed(1)+' '+a.h[1].toFixed(1)+') rotate('+(-(a.w+wr)*180/Math.PI).toFixed(1)+')');hd(ME.hN,an,P.wN);hd(ME.hF,af,P.wF);
  const fu=(e,b,z)=>{const q=ab(b.an);setA(e,'transform','translate('+q[0].toFixed(1)+' '+q[1].toFixed(1)+') rotate('+(-b.fa*180/Math.PI).toFixed(1)+')');};fu(ME.fN,n);fu(ME.fF,f);
  setA(ME.kF[0],'d',rd);setA(ME.kF[1],'d',lb.d);setA(ME.fi[0],'d',rd);setA(ME.fi[1],'d',lb.d);setA(ME.kopK,'transform',kt);setA(ME.kop,'transform',kt);
  // innen
  const nu=(i,v)=>[W[i][0]+Math.cos(W[i][2])*v,W[i][1]+Math.sin(W[i][2])*v];const kp=(a,b)=>{const c=Math.cos(kw),z=Math.sin(kw);return[E[0]+a*c-b*z,E[1]+a*z+b*c];};
  const hs=kp(-5,-8);setA(ME.rm,'d',kurve([hs,nu(13,-3),nu(11,-10),nu(8,-9),nu(5,-7),nu(3,-10)]));setA(ME.nerv[0],'d',kurve([nu(12,-7),[SH[0],SH[1]+4],[an.e[0],an.e[1]],[an.h[0],an.h[1]]]));setA(ME.nerv[1],'d',kurve([nu(3,-10),[H[0]-6,H[1]+14],ab([n.kn[0]-4,n.kn[1]]),ab(n.an)]));
  const c1=nu(5,8);setA(ME.darm,'d',kurve([nu(2,14),nu(6,14),nu(6.0|0,-2),nu(4,-1),nu(4,9),nu(3,8),nu(3,-3),nu(1,-6)]));const bl=nu(1,9),hz2=nu(10,9);tr(ME.bla,bl[0],bl[1]);tr(ME.hrz,hz2[0],hz2[1],' scale('+(1+.1*Math.max(0,Math.sin(mt*7))).toFixed(2)+')');
  // Gesicht
  const mi=s.mimik,bz=lerp(3.2,9,mi),bli=(mt%bz)<.14;setA(ME.aug,'transform',bli?'translate(0 2.6)':'');const blk=S.akt==='greifen'?1:0;setA(ME.pup,'opacity',bli?'0':'1');setA(ME.pup,'cy',(-29.5+(s.blick>.3?0:blk*1.6)).toFixed(1));
  const la=(1-mi)*(.5+.5*Math.sin(mt*.6));setA(ME.mu,'d','M24 '+(-3.5-3*la).toFixed(1)+'C27 '+(-3+la).toFixed(1)+' 32 '+(-4+.6*la).toFixed(1)+' 36 '+(-6).toFixed(1)+(s.schluck>.5?'':''));
  setA(ME.sn,'fill',mix([222,196,160],[43,26,22],Math.pow(R.n,.8)));setA(ME.stri,'fill',mix([240,226,210],[243,154,31],R.D));
  // Rigor
  const ro=(s.rigor*.42).toFixed(2);[[lb.m,20],[rumpfM(W),24],[gf.m,10],[gn.m,10]].forEach((q,i)=>{const e=ME.rig[i];setA(e,'opacity',s.rigor<.12?'0':ro);setA(e,'d',q[0]);setA(e,'stroke-width',q[1]);});
  // Beiwerk
  setA(ME.stuhl,'opacity',P.sitz?'1':'0');const gr=S.akt==='greifen';setA(ME.tisch,'opacity',gr?'1':'0');setA(ME.tasse,'opacity',gr?'1':'0');tr(ME.tasse,494,400);
  const zi=(e,a,v,i)=>{setA(e,'opacity',v>.12?Math.min(1,v*1.4).toFixed(2):'0');if(v>.12){const q=a.h,r0=30+i*0,sd=i%2?1:-1;setA(e,'d','M'+(q[0]+sd*(20)).toFixed(1)+' '+(q[1]+4).toFixed(1)+'q'+(sd*6)+' 9 0 18');}};zi(ME.zit[0],an,P.trN,0);zi(ME.zit[1],an,P.trN,1);zi(ME.zit[2],af,P.trF,0);zi(ME.zit[3],af,P.trF,1);
  // Gelenkpunkte für die Beschriftung, geglättet
  const J={kopf:kp(-6,-62),gesicht:kp(28,-22),auge:kp(30,-30),nase:kp(42,-22),mund:kp(35,-6),hals:nu(13,8),brust:nu(9,24),schulterN:SH,schulterF:nu(12,10),ellN:an.e,handN:[an.h[0],an.h[1]+12],herz:hz2,magen:nu(7,12),bauch:nu(4,16),blase:bl,knie:ab(n.kn),fuss:[ab(n.an)[0]+12,ab(n.an)[1]+8]};
  ME.J=ME.J||{};for(const k in J){const o=ME.J[k];if(!o)ME.J[k]=J[k].slice();else{const t=Math.min(1,dt*7);o[0]+=(J[k][0]-o[0])*t;o[1]+=(J[k][1]-o[1])*t;}}
  if(!klein||ME.neu)setzLabels(klein);
}
function rumpfM(W){return kurve(W.filter((q,i)=>i>1&&i<12&&i%2===0).map(q=>[q[0]-Math.cos(q[2])*4,q[1]-Math.sin(q[2])*4]));}
function setzLabels(klein){
  const mini=S.big!=='koerper'||!!S.symOffen;const ord={r:[],l:[]};SYM.forEach(y=>{if(R.s[y.id]>=.12)ord[y.s].push(y);});
  SYM.forEach(y=>{const o=ME.lab[y.id],on=R.s[y.id]>=.12;setA(o.g,'display',on?'':'none');});
  const seen={};['r','l'].forEach(q=>{const L=ord[q],sum=L.reduce((a,y)=>a+(ME.lab[y.id].zl===2?46:36),0),k=Math.min(1,606/Math.max(sum,1));let yy=Math.max(18,(q==='r'?300:250)-sum*k/2);
    L.forEach(y=>{const o=ME.lab[y.id],hh=(o.zl===2?46:36)*k,ly=yy+hh/2;yy+=hh;const j=ME.J[y.j].slice();const c=seen[y.j]=(seen[y.j]||0)+1;if(c>1){j[0]+=(q==='r'?1:-1)*(c-1)*9;j[1]+=(c-1)*7*(c%2?-1:1);}
      const lx=q==='r'?568:194;tr(o.d,j[0],j[1],S.symOffen===y.id?' scale('+(1.9+.35*Math.sin(mt*5)).toFixed(2)+')':'');if(!mini){tr(o.t,lx,ly);const ex=q==='r'?lx-6:lx+6;setA(o.l,'d','M'+j[0].toFixed(0)+' '+j[1].toFixed(0)+'L'+(q==='r'?ex-22:ex+22)+' '+ly.toFixed(0)+'H'+ex);setA(o.l,'opacity',S.symOffen&&S.symOffen!==y.id?'.18':'.65');}else setA(o.l,'d','');});});
}
/* =====================================================================
   8. Erklärung mit Lupe am Körper
   ===================================================================== */
let SL=null;
function zeigSym(id){
  const y=SG[id],b=$('bMensch');S.symOffen=id;b.textContent='';$('cKoerper').classList.add('offen');$('pMensch').className='pane '+(y.s==='r'?'li':'re');menschBox();b.className='blase '+(y.s==='r'?'li':'re')+(y.k==='k'?' k':'');b.hidden=false;SL=null;
  const z=h('button',{cls:'zu','aria-label':'Schließen'},'✕',b);z.addEventListener('click',ev=>{ev.stopPropagation();schliessSym();});
  h('h3',null,y.n,b);h('p',{cls:'art'},(y.f?y.f+' · ':'')+KLASSE[y.k],b);
  if(y.lupe){const s=sv('svg',{viewBox:'0 0 260 118','aria-hidden':'true'},b);SL=LUP[y.lupe](s);}
  [['Was? ',y.was],['Warum? ',y.warum],['Pflege: ',y.pfl]].forEach(q=>{const p=h('p',null,null,b);h('b',null,q[0],p);p.appendChild(document.createTextNode(q[1]));});
  if(y.akt&&S.akt!==y.akt){S.akt=y.akt;aktT=0;syncSeg();}
  b.scrollTop=0;
}
function menschBox(){ME.s.setAttribute('viewBox',S.big==='koerper'&&!S.symOffen?'14 40 736 596':'200 74 384 558');ME.neu=true;}
function schliessSym(){$('cKoerper').classList.remove('offen');S.symOffen=null;SL=null;$('bMensch').hidden=true;menschBox();}
const LUP={
  gesicht(s){const g=sv('g',{transform:'translate(130 60)'},s);sv('path',{d:'M-40 -14C-42 -44 -22 -56 0 -56C22 -56 42 -44 40 -14C39 16 22 46 0 50C-22 46 -39 16 -40 -14Z',fill:'#ecdac7',stroke:KONT,'stroke-width':2.4},g);[-42,42].forEach(x=>sv('ellipse',{cx:x,cy:-4,rx:6,ry:11,fill:'#e3ccb5',stroke:KONT,'stroke-width':2},g));sv('path',{d:'M-1 -8C-3 2 -7 9 -5 12C-2 15 3 15 6 12',fill:'none',stroke:KONT,'stroke-width':1.8},g);
    const br=[-1,1].map(q=>sv('path',{fill:'none',stroke:'#8c7466','stroke-width':3.4,'stroke-linecap':'round'},g)),au=[-1,1].map(q=>{const e=sv('g',{transform:'translate('+q*17+' -13)'},g);sv('ellipse',{rx:9,ry:5.4,fill:'#fff',stroke:'#5a4236','stroke-width':1.4},e);sv('circle',{r:3.6,fill:'#4b6a5c'},e);sv('circle',{r:1.6,fill:'#1c1c1c'},e);return e;}),li=[-1,1].map(q=>sv('ellipse',{cx:q*17,cy:-13,rx:9.6,ry:6,fill:'#ddc5ad',stroke:'#5a4236','stroke-width':1.2,opacity:0},g)),mu=sv('path',{fill:'#c9786a',stroke:'#8f4a3e','stroke-width':1.6},g),fa=[-1,1].map(q=>sv('path',{d:'M'+q*16+' 10Q'+q*23+' 18 '+q*20+' 28',fill:'none',stroke:KONT,'stroke-width':1.5},g)),gl=[[-14,-40,14,6],[22,4,6,9],[-24,4,6,9],[0,2,3,6]].map(q=>sv('ellipse',{cx:q[0],cy:q[1],rx:q[2],ry:q[3],fill:'#fff',opacity:0},g));
    return()=>{const m=R.s.mimik,z=(1-m)*ease(.5+.8*Math.sin(mt*1.1)),bl=(mt%lerp(2.6,8,m))<.15;br.forEach((e,i)=>{const q=i?1:-1;setA(e,'d','M'+q*8+' '+(-25-5*z).toFixed(1)+'Q'+q*18+' '+(-31-6*z).toFixed(1)+' '+q*28+' '+(-24-3*z).toFixed(1));});li.forEach(e=>setA(e,'opacity',bl?'1':'0'));const w=lerp(11,20,z);setA(mu,'d','M'+(-w).toFixed(1)+' '+(27-5*z).toFixed(1)+'Q0 '+(28+6*z).toFixed(1)+' '+w.toFixed(1)+' '+(27-5*z).toFixed(1)+'Q0 '+(31+18*z).toFixed(1)+' '+(-w).toFixed(1)+' '+(27-5*z).toFixed(1)+'Z');fa.forEach(e=>setA(e,'opacity',(z*.8).toFixed(2)));gl.forEach(e=>setA(e,'opacity',(R.s.salben*.75).toFixed(2)));};},
  hand(s){const g=sv('g',{transform:'translate(36 66)'},s);sv('path',{d:'M-40 -19H36C56 -24 78 -24 92 -16C100 -8 100 14 90 20C74 28 52 24 36 18H-40Z',fill:'#ecdac7',stroke:KONT,'stroke-width':2.4},g);const fi=[0,1,2,3].map(()=>sv('path',{fill:'none',stroke:KONT,'stroke-width':17,'stroke-linecap':'round','stroke-linejoin':'round'},g)),fg=[0,1,2,3].map(()=>sv('path',{fill:'none',stroke:'#ecdac7','stroke-width':12.6,'stroke-linecap':'round','stroke-linejoin':'round'},g));const t1=sv('path',{fill:'none',stroke:KONT,'stroke-width':18,'stroke-linecap':'round'},g),t2=sv('path',{fill:'none',stroke:'#e6d0ba','stroke-width':13.6,'stroke-linecap':'round'},g),pi=sv('circle',{r:5.5,fill:'#fff',stroke:'#c0392b','stroke-width':1.6,'stroke-dasharray':'3 2'},g);
    return()=>{const a=R.s.tremor*(reduce?.4:1)*((S.akt==='greifen')?.15:1),w=Math.sin(mt*31.4)*a,v=Math.cos(mt*31.4)*a;setA(g,'transform','translate(36 '+(66+2.5*w).toFixed(1)+') rotate('+(3*w).toFixed(1)+')');[[84,-12],[90,-3],[88,7],[80,15]].reverse().forEach((q,i)=>{const k=3-i,d='M'+q[0]+' '+q[1]+'Q'+(q[0]+36-k*3)+' '+(q[1]-6)+' '+(q[0]+46-k*5+3*w).toFixed(1)+' '+(q[1]+18-k*3+6*v*(1-k*.2)).toFixed(1);setA(fi[i],'d',d);setA(fg[i],'d',d);});const tx=122+8*v,ty=20+7*w,d='M56 16Q84 38 '+tx.toFixed(1)+' '+ty.toFixed(1);setA(t1,'d',d);setA(t2,'d',d);tr(pi,133+2*v,14+2*w);setA(pi,'opacity',a>.15?'1':'0');};},
  ellbogen(s){sv('path',{d:'M12 40L118 52',stroke:KONT,'stroke-width':33,'stroke-linecap':'round'},s);sv('path',{d:'M12 40L118 52',stroke:'#ecdac7','stroke-width':28.6,'stroke-linecap':'round'},s);const f=sv('g',{},s);sv('path',{d:'M0 0L92 0',stroke:KONT,'stroke-width':27,'stroke-linecap':'round'},f);sv('path',{d:'M0 0L92 0',stroke:'#ecdac7','stroke-width':22.6,'stroke-linecap':'round'},f);const za=sv('g',{},s);let d='';for(let i=0;i<24;i++){const a=i/24*6.283,r=i%2?13:18;d+=(i?'L':'M')+(Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1);}sv('path',{d:d+'Z',fill:'#8796a3',stroke:'#3d4a54','stroke-width':1.4},za);sv('circle',{r:4,fill:'#fff'},za);st({x:252,y:112,'text-anchor':'end','font-size':11.5,fill:MUT},'Zahnrad (Modellbild)',s);
    return()=>{const r=R.s.rigor,p=.5-.5*Math.cos(mt*lerp(1.8,1,r)),n=9,st0=Math.floor(p*n)/n+ease(frac(p*n)*2.4-1.4)/n,q=lerp(p,st0,c01(r*1.8)),w=lerp(38,-58,q);setA(f,'transform','translate(118 52) rotate('+w.toFixed(1)+')');setA(za,'transform','translate(118 52) rotate('+w.toFixed(1)+')');setA(za,'opacity',c01(r*2.2).toFixed(2));};},
  schrift(s){[34,64,94].forEach(y=>sv('line',{x1:10,y1:y,x2:250,y2:y,stroke:'#cfdbe2'},s));const p=[0,1].map(()=>sv('path',{fill:'none',stroke:'#1f3f6e','stroke-width':2.2,'stroke-linecap':'round','stroke-linejoin':'round'},s)),st1=sv('path',{d:'M0 0L5 -11L30 -38L38 -31L12 -5Z',fill:'#d9871f',stroke:'#6b4a12','stroke-width':1.3},s);
    return()=>{const m=c01(R.s.schrift),t=frac(mt*lerp(.2,.13,m))*1.15;let ex=14,ey=60;[0,1].forEach(z=>{let d='';const bis=c01(t*2-z);for(let i=0;i<=160*bis;i++){const u=i/160,k=lerp(1,Math.max(.16,1-.95*u-.25*z),m),a=u*6.283*lerp(11,15,m),x=14+u*226*lerp(1,.86,m)+Math.sin(a)*7*k,y=58+z*32-(1-Math.cos(a))*(i%47<15?13:8)*k+(m*Math.sin(i*1.9)*.5);d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);if(bis<1||z===1){ex=x;ey=y;}}setA(p[z],'d',d);});tr(st1,ex,ey);};},
  schritte(s){sv('rect',{x:0,y:34,width:260,height:54,fill:'#f1ebdf'},s);const f=[];for(let i=0;i<16;i++){const g=sv('g',{},s);sv('path',{d:'M-9 0C-9 -5 -3 -5 2 -5.5C8 -6 12 -4 12 0C12 4 7 5 2 4.5C-3 4 -9 5 -9 0Z',fill:'#7a6a5c'},g);f.push(g);}st({x:8,y:22,'font-size':12,fill:MUT},'Fußspuren von oben',s);
    return()=>{const g=R.s.gang,w=lerp(54,14,g),a=R.s.ataxie,sp=frac(mt*lerp(.9,1.2,g)/2)*2*w;f.forEach((e,i)=>{const x=i*w-sp+(a>.1?Math.sin(i*2.7)*10*a:0),y=61+(i%2?1:-1)*(9+(a>.1?9*a+Math.sin(i*4.1)*5*a:0));setA(e,'opacity',x>8&&x<250?'1':'0');tr(e,x,y,' rotate('+((i%2?1:-1)*6)+')');});};},
  tippen(s){st({x:8,y:16,'font-size':12,fill:MUT},'Finger und Daumen tippen',s);sv('line',{x1:14,y1:104,x2:250,y2:104,stroke:'#9aa5ad'},s);const p=sv('path',{fill:'none',stroke:'#c0392b','stroke-width':2.4},s),g=sv('g',{},s),k=[0,1].map(()=>sv('path',{fill:'none',stroke:KONT,'stroke-width':15,'stroke-linecap':'round','stroke-linejoin':'round'},g));sv('path',{d:'M150 32Q176 22 200 34Q212 48 198 62Q174 68 150 60Z',fill:'#ecdac7',stroke:KONT,'stroke-width':2.2},g);const f=[0,1].map(()=>sv('path',{fill:'none',stroke:'#ecdac7','stroke-width':11,'stroke-linecap':'round','stroke-linejoin':'round'},g));
    const w=x=>{const m=R.s.brady,f=lerp(1.5,.8,m);return(.5-.5*Math.cos(x*f*6.283))*lerp(1,Math.max(.1,1-x*.17-.2),m);};return()=>{const t=mt%6;let d='';for(let i=0;i<=80;i++){const x=i/80*t;d+=(i?'L':'M')+(14+x*29).toFixed(1)+' '+(102-w(x)*46).toFixed(1);}setA(p,'d',d);const o=w(t)*30;const d1='M194 38Q222 '+(26-o*.5).toFixed(1)+' 240 '+(44-o).toFixed(1),d2='M188 56Q214 '+(66+o*.1).toFixed(1)+' 238 '+(56+o*.12).toFixed(1);setA(k[0],'d',d1);setA(f[0],'d',d1);setA(k[1],'d',d2);setA(f[1],'d',d2);};},
  stimme(s){sv('path',{d:KOPF,fill:'#ecdac7',stroke:KONT,'stroke-width':2.4,transform:'translate(48 86) scale(.98)'},s);const l=[];for(let i=0;i<7;i++)l.push(sv('path',{fill:'none',stroke:'#2a6f73','stroke-width':3,'stroke-linecap':'round'},s));return()=>{const m=R.s.stimme;l.forEach((e,i)=>{const r=frac(mt*.7+i/7),x=96+r*150*lerp(1,.42,m),hh=(8+r*34)*lerp(1,.3,m)*(1+.35*(1-m)*Math.sin(mt*5+i));setA(e,'d','M'+x.toFixed(1)+' '+(80-hh).toFixed(1)+'Q'+(x+hh*.4).toFixed(1)+' 80 '+x.toFixed(1)+' '+(80+hh).toFixed(1));setA(e,'opacity',((1-r)*lerp(1,.5,m)).toFixed(2));});};},
  augen(s){const g=[72,188].map(x=>{sv('path',{d:'M'+(x-44)+' 62Q'+x+' 18 '+(x+44)+' 62Q'+x+' 100 '+(x-44)+' 62Z',fill:'#fff',stroke:'#5a4236','stroke-width':2.4},s);const e=sv('g',{},s);sv('circle',{r:16,fill:'#4b6a5c',stroke:'#2d4238','stroke-width':1.6},e);sv('circle',{r:7,fill:'#171717'},e);return{e:e,x:x};});const p=sv('path',{d:'M0 -9V9m0 0l-5 -6m5 6l5 -6',fill:'none',stroke:'#c97a10','stroke-width':3,'stroke-linecap':'round'},s);st({x:130,y:114,'text-anchor':'middle','font-size':11.5,fill:MUT},'Pfeil = gewünschte Blickrichtung',s);return()=>{const t=mt%8,r=t<2?[0,1]:t<4?[0,-1]:t<6?[1,0]:[-1,0],b=R.s.blick,f=ease((t%2)*2.4)*(1-ease((t%2-1.5)*3));g.forEach(q=>tr(q.e,q.x+r[0]*18*f,60+r[1]*13*f*(1-b)));setA(p,'transform','translate(130 60) rotate('+(r[1]===1?0:r[1]===-1?180:r[0]===1?-90:90)+')');};},
  druck(s){const X=t=>18+t*226;sv('rect',{x:18,y:14,width:80,height:84,fill:'#eef2f6'},s);sv('rect',{x:98,y:14,width:146,height:84,fill:'#fbf0e4'},s);st({x:58,y:112,'text-anchor':'middle','font-size':12,fill:INK},'liegen',s);st({x:170,y:112,'text-anchor':'middle','font-size':12,fill:INK},'stehen',s);st({x:22,y:26,'font-size':11.5,fill:MUT},'Blutdruck',s);const p=sv('path',{fill:'none',stroke:'#c0392b','stroke-width':3,'stroke-linejoin':'round'},s),k=sv('circle',{r:5,fill:'#c0392b'},s);return()=>{const o=c01(R.s.ortho),t=Math.min(1,frac(mt*.16)*1.15);let d='',y=0,x=0;for(let i=0;i<=60*t;i++){const u=i/60;const v=u<.36?0:(u-.36)/.64;y=44+ease(v*5)*lerp(7,38,o)*(1-lerp(1,.15,o)*ease((v-.18)*3))+Math.sin(u*70)*1.6;x=X(u);d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);}setA(p,'d',d);tr(k,x,y);};},
  darm(s){const P=mkPath([[14,60],[70,48],[130,70],[190,52],[246,62]]);const a=sv('path',{fill:'none',stroke:'#a8604f','stroke-width':46,'stroke-linecap':'butt',d:kurve(P.pts)},s);sv('path',{fill:'none',stroke:'#eec0b2','stroke-width':39,d:kurve(P.pts)},s);const r=[0,1,2,3,4].map(()=>sv('path',{fill:'none',stroke:'#a8604f','stroke-width':5,'stroke-linecap':'round'},s)),b=[0,1,2].map(()=>sv('ellipse',{rx:15,ry:10,fill:'#8a6238',stroke:'#5b3f20','stroke-width':1.4},s));st({x:130,y:112,'text-anchor':'middle','font-size':11.5,fill:MUT},'Darmbewegung (Peristaltik)',s);let ph=0,l=mt;return()=>{const o=c01(R.s.obst);ph+=clamp(mt-l,0,.1)*lerp(.17,.035,o);l=mt;b.forEach((e,i)=>{const q=along(P,frac(ph+i/3));tr(e,q[0],q[1]);});r.forEach((e,i)=>{const u=frac(ph+i/5+.12),q=along(P,u),z=lerp(9,3,o);setA(e,'d','M'+q[0].toFixed(1)+' '+(q[1]-21).toFixed(1)+'v'+z.toFixed(1)+'M'+q[0].toFixed(1)+' '+(q[1]+21).toFixed(1)+'v'+(-z).toFixed(1));});};}
};
/* =====================================================================
   9. Bedienung
   ===================================================================== */
function setBig(k){S.big=k;const st0=$('stage');st0.dataset.big=k;
  [['hirn','cHirn'],['neuron','cNeuron'],['koerper','cKoerper']].forEach(q=>{const e=$(q[1]),g=k===q[0];e.classList.toggle('mini',!g);e.classList.toggle('klein',!!k&&!g);const b=e.querySelector('.gross');b.textContent=g?'Übersicht':'Groß';b.setAttribute('aria-label',g?'Zurück zur Übersicht':e.querySelector('h2').textContent.replace(/^\d · /,'')+' groß zeigen');});
  document.querySelectorAll('#pk-cHirn svg.stat,#pk-cHirn svg.dyn').forEach(s=>s.setAttribute('viewBox',k==='hirn'?s._vb:s._vm));
  
  if(k!=='hirn')$('bHirn').hidden=true;if(k!=='koerper')schliessSym();menschBox();neuWahl();syncSeg();}
function syncSeg(){const f=(id,v)=>document.querySelectorAll('#pk-'+id+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v?'true':'false'));f('hirnSeg',S.hirn);f('neuSeg',S.lupe);f('aktSeg',S.akt);}
let UI={};
function neu(){ // nach jeder Einstellung
  rechne();hirnStatisch();neuStatisch();
  const A=R.A;setT($('artName'),A.kurz||A.name);$('nigra').value=S.n;$('dopa').value=Math.round(R.D*100);
  setT($('nigraV'),nigraWort(S.n));setT($('dopaV'),dopaWort(R.D));setT($('wirkV'),wirkWort(R.w));$('nigra').setAttribute('aria-valuetext',nigraWort(S.n));$('dopa').setAttribute('aria-valuetext',dopaWort(R.D));
  $('wirkI').style.left=(clamp(R.w/1.5,.01,.99)*100).toFixed(1)+'%';setT($('hinweis'),hinweis());
  UI.arten.forEach(o=>{const on=o.id===S.art;o.b.setAttribute('aria-pressed',on?'true':'false');o.i.hidden=!on||o.id==='gesund'&&false;});
  UI.sw.forEach(o=>{const on=!!S[o.k];o.b.setAttribute('aria-pressed',on?'true':'false');setT(o.st,on?'an':'aus');});
  document.querySelectorAll('#pk-ldSeg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===S.ld?'true':'false'));$('zeitBox').hidden=!S.ld;$('zeit').value=S.zeit;setT($('zeitV'),['gerade eingenommen','wirkt voll','lässt nach','überfällig'][S.zeit]);$('zeit').setAttribute('aria-valuetext',$('zeitV').textContent);
  UI.comtH.hidden=!(S.comt&&!S.ld);
  UI.sym.forEach(o=>{const v=R.s[o.id];setT(o.st,stufe(v)||'–');o.bar.style.width=Math.round(v*100)+'%';o.b.style.opacity=v<.12?.6:1;});
  if(S.symOffen&&R.s[S.symOffen]<.12)setT($('hinweis'),'„'+SG[S.symOffen].n+'“ ist mit dieser Einstellung nicht da.');
  if(ME.J&&S.big&&S.big!=='koerper')setzLabels(true);
}
function setArt(id){const a=AG[id];S.art=id;S.n=a.n;S.off=0;S.haldol=!!a.haldol;stopVerlauf();aktT=0;neu();}
function medsAus(){S.ld=0;S.zeit=1;S.ag=S.mao=S.comt=S.ama=S.ach=S.haldol=S.mcp=false;}
let vl=null;
function stopVerlauf(){if(!vl)return;vl=null;$('btnVerlauf').textContent='Verlauf abspielen';}
function verlauf(){if(vl){stopVerlauf();return;}if(S.art==='gesund'||!AG[S.art].lewy||S.n<100){const art=AG[S.art].lewy&&S.art!=='gesund'?S.art:'pk_aequ';S.art=art;S.n=100;S.off=0;medsAus();}neu();vl={n:100};$('btnVerlauf').textContent='Anhalten';}
function verlaufDyn(dt){if(!vl)return;vl.n-=dt*5;const n=Math.max(8,Math.round(vl.n));if(n!==S.n){S.n=n;neu();}if(n<=8)stopVerlauf();}
function preset(k){
  stopVerlauf();schliessSym();medsAus();S.off=0;S.art='pk_aequ';S.n=30;S.akt='gehen';S.paused=false;let big='koerper',sym=null;S.lupe='';S.hirn='seite';
  const P={gesund(){S.art='gesund';S.n=100;big='';},mittel(){S.hirn='mittel';big='hirn';},kreis(){S.hirn='kreis';big='hirn';S.n=20;},frueh(){S.n=60;},spaet(){S.n=12;S.akt='gehen';},tremor(){S.art='pk_tr';S.n=20;S.akt='ruhe';sym='tremor';},greifen(){S.art='pk_tr';S.n=20;S.akt='greifen';sym='tremor';},takt(){S.art='pk_tr';S.n=20;S.lupe='loop';big='neuron';},schleife(){S.n=15;S.lupe='loop';big='neuron';},endplatte(){S.lupe='ach';big='neuron';},synapse(){S.lupe='dopa';big='neuron';},ldopa(){S.ld=2;S.lupe='dopa';big='neuron';},agonist(){S.ag=true;S.lupe='dopa';big='neuron';},msa(){S.art='msap';S.n=30;S.ld=3;S.lupe='dopa';big='neuron';},medi(){S.art='medi';S.n=100;S.haldol=true;S.ld=3;S.lupe='dopa';big='neuron';},off(){S.n=15;S.ld=2;S.zeit=3;},krise(){S.n=5;}};
  P[k]();aktT=0;frzT=99;setBig(big);neu();if(k==='takt'){zyk=plan(R.s.brady)[7];vz=zyk;}if(sym)zeigSym(sym);syncPause();
}
function syncPause(){const b=$('btnPause');b.setAttribute('aria-pressed',S.paused?'true':'false');b.textContent=S.paused?'▶ Weiter':'Pause';$('btnSlow').setAttribute('aria-pressed',S.slow?'true':'false');}
function schalter(p,o,rot){const b=h('button',{cls:'sw'+(rot?' rot':''),'aria-pressed':'false'},null,p);h('span',{cls:'track'},null,b);const t=h('span',null,o.n,b);if(o.h)h('small',null,o.h,t);const s=h('span',{cls:'state'},'aus',b);b.addEventListener('click',()=>{S[o.id]=!S[o.id];neu();});UI.sw.push({k:o.id,b:b,st:s});return b;}
function buildUI(){
  UI={arten:[],sw:[],sym:[]};
  // Arten
  const ta=$('tab-arten');h('p',{cls:'hint'},'Wählt das Krankheitsbild. Die Regler oben springen auf einen typischen Wert und lassen sich danach frei verstellen.',ta);let gr=null;
  ARTEN.forEach(a=>{if(a.gr!==gr&&a.gr)h('h3',null,a.gr,ta);gr=a.gr;const b=h('button',{cls:'wahl','aria-pressed':'false'},a.name,ta),i=h('div',{cls:'info'},null,ta);a.t.forEach(t=>h('p',null,t,i));b.addEventListener('click',()=>{const v=S.art;setArt(a.id);if(v!==a.id)b.scrollIntoView({block:'nearest'});});UI.arten.push({id:a.id,b:b,i:i});});
  h('p',{cls:'hint',style:'margin-top:10px'},'„Parkinson-Krankheit“ meint die eigenständige Krankheit. „Parkinson-Syndrom“ ist der Oberbegriff für alle Formen. Selten lösen auch Tumoren ein Parkinson-Syndrom aus.',ta);
  // Medikamente
  const tm=$('tab-medis');h('h3',null,'Levodopa (L-Dopa)',tm);h('p',{cls:'hint'},'Stellt ein, wie viel Levodopa der Mensch bekommt. Mit Benserazid (Madopar®) oder Carbidopa (Nacom®, Isicom®).',tm);
  const sg=h('div',{cls:'seg',id:'pk-ldSeg',role:'group','aria-label':'Menge Levodopa'},null,tm);['aus','wenig','mittel','viel'].forEach((t,i)=>{const b=h('button',{'data-v':i},t,sg);b.addEventListener('click',()=>{S.ld=i;if(!i)S.zeit=1;neu();});});
  const zb=h('div',{id:'pk-zeitBox',cls:'sl',style:'margin-top:8px'},null,tm);h('label',{for:'pk-zeit'},'Zeit seit der letzten Gabe',zb);h('span',{cls:'val',id:'pk-zeitV'},'',zb);const zr=h('input',{type:'range',id:'pk-zeit',min:0,max:3,step:1},null,zb);zr.addEventListener('input',()=>{S.zeit=+zr.value;neu();});
  const ld=h('div',{cls:'ecard'},null,tm);h('b',null,'So wirkt Levodopa',ld);ld.appendChild(document.createTextNode('Vorstufe von Dopamin. Gelangt ins Gehirn und wird dort umgebaut. Wirksamstes Mittel gegen Bradykinese und Rigor. Nach Jahren drohen Wirkungsschwankungen und Dyskinesien. Weitere Nebenwirkungen: Übelkeit, niedriger Blutdruck, Halluzinationen.'));
  h('h3',null,'Weitere Mittel',tm);MEDS.forEach(m=>{if(m.id==='haldol')h('h3',null,'Mittel, die Parkinson verschlechtern',tm);schalter(tm,m,m.rot);h('p',{cls:'hint',style:'margin-top:3px'},m.was,tm);if(m.id==='comt')UI.comtH=h('p',{cls:'fb no'},'Ohne Levodopa hat ein COMT-Hemmer hier keine Wirkung.',tm);
    const b=h('button',{cls:'btn','aria-expanded':'false'},'Mehr dazu',tm),i=h('div',{cls:'help',hidden:''},null,tm);m.t.forEach(t=>h('p',null,t,i));b.addEventListener('click',()=>{i.hidden=!i.hidden;b.setAttribute('aria-expanded',i.hidden?'false':'true');});});
  const ab=h('button',{cls:'btn',style:'width:100%;margin-top:12px'},'Alle Medikamente aus',tm);ab.addEventListener('click',()=>{medsAus();neu();});
  h('p',{cls:'hint',style:'margin-top:8px'},'Lernmodell: Mengen und Zeiten sind bildlich, keine Dosierungsangaben. Auswahl und Dosis legen Ärztinnen und Ärzte fest.',tm);
  // Symptome
  const ts=$('tab-symp');h('p',{cls:'hint'},'Zeigt, was mit der aktuellen Einstellung zu sehen ist. Antippen öffnet die Erklärung am Körper.',ts);
  [['k','Kardinalsymptome'],['m','Weitere Bewegungssymptome'],['v','Nicht-motorische Symptome'],['s','Zeichen besonderer Formen'],['n','Nebenwirkungen und zu viel Dopamin']].forEach(g=>{h('h3',null,g[1],ts);SYM.filter(y=>y.k===g[0]).forEach(y=>{const b=h('button',{cls:'wahl'+(y.k==='k'?' k':'')},null,ts);const r=h('span',{cls:'st'},null,b),t=h('span',null,'',r);r.appendChild(document.createTextNode(' '));const bk=h('span',{cls:'balken'},null,r),bi=h('i',null,null,bk);h('span',null,y.n,b);b.addEventListener('click',()=>{setBig('koerper');zeigSym(y.id);neu();});UI.sym.push({id:y.id,b:b,st:t,bar:bi});});});
  // Karten
  const tk=$('tab-karten');KARTEN.forEach(k=>{const c=h('div',{cls:'ecard '+k[0]},null,tk);h('b',null,k[1],c);c.appendChild(document.createTextNode(k[2]));if(k[3]){const d=h('div',null,null,c),b=h('button',{cls:'btn'},'In der Simulation zeigen',d);b.addEventListener('click',()=>preset(k[3]));}});
  h('h3',null,'Glossar',tk);const gl=h('div',{cls:'info',style:'margin:0;border:1px solid var(--line);border-radius:3px'},null,tk);GLOSSAR.forEach(g=>{const p=h('p',null,null,gl);h('b',null,g[0]+': ',p);p.appendChild(document.createTextNode(g[1]));});
  buildUeben();
}
/* =====================================================================
   10. Üben
   ===================================================================== */
const nurKrank=()=>AG[S.art].lewy&&S.art!=='gesund'&&S.art!=='dlb';
const AUFG=[
 {q:'Stelle eine Parkinson-Krankheit ein, bei der schon viele Nigra-Zellen fehlen, am Körper aber noch keine Bewegungsstörung zu sehen ist.',b:'Welche Zeichen sind trotzdem schon da?',h1:'Das Gehirn gleicht den Verlust eine Zeit lang aus. Such den Bereich, in dem die Wirkung am Rezeptor noch ausreicht.',h2:'Wähle den Äquivalenz-Typ, alle Medikamente aus. Schieb „Substantia nigra“ auf „deutlich weniger“.',ok:()=>nurKrank()&&S.n<=75&&S.n>=50&&R.M<.12&&!S.ld&&!S.ag&&S.off<.06,tipp:()=>!nurKrank()?'Wähle zuerst eine Form der Parkinson-Krankheit.':S.n>75?'Es fehlen noch zu wenige Zellen.':S.ld||S.ag||S.off>=.06?'Es soll ohne Medikamente und ohne zusätzliches Dopamin klappen.':'Es sind schon Bewegungssymptome da.'},
 {q:'Löse einen deutlichen Ruhetremor aus und bring den Menschen in die Haltung, in der man ihn am besten sieht.',b:'Was ändert sich, wenn der Mensch danach greift?',h1:'Nicht jeder Typ zittert gleich stark. Und: „Ruhe“ steckt schon im Namen.',h2:'Wähle den Tremordominanz-Typ und stell den Menschen auf „Ruhe“.',ok:()=>R.s.tremor>=.38&&S.akt==='ruhe',tipp:()=>R.s.tremor<.38?'Der Tremor ist noch zu schwach.':'Der Tremor ist da. Welche Haltung passt?'},
 {q:'Stelle einen Menschen ein, der sehr steif und langsam ist, aber nicht zittert.',b:'Warum wird diese Form oft spät erkannt?',h1:'Es gibt einen Typ, bei dem Bradykinese und Rigor im Vordergrund stehen.',h2:'Wähle den akinetisch-rigiden Typ und verringere die Substantia nigra weiter.',ok:()=>R.s.rigor>=.38&&R.s.brady>=.38&&R.s.tremor<.12,tipp:()=>R.s.tremor>=.12?'Es ist noch ein Tremor da.':'Rigor und Bradykinese sind noch zu schwach.'},
 {q:'Löse ein Parkinson-Syndrom aus, obwohl die Substantia nigra vollständig ist und genug Dopamin da ist.',b:'Was siehst du in der Lupe „Dopamin-Synapse“?',h1:'Wenn der Schlüssel da ist, kann trotzdem das Schloss verstopft sein.',h2:'Schalte Haloperidol ein oder wähle „Medikamentös ausgelöst“.',ok:()=>S.n>=95&&R.D>.85&&R.block>.1&&R.M>.12,tipp:()=>S.n<95?'Die Substantia nigra soll vollständig bleiben.':R.D<=.85?'Es soll genug Dopamin da sein.':'Woran könnte es liegen, wenn genug Dopamin da ist?'},
 {q:'Ein Mensch mit fortgeschrittener Parkinson-Krankheit (Substantia nigra stark geschrumpft) soll sich wieder gut bewegen – ohne Überbewegungen.',b:'Welche Symptome bleiben trotz Behandlung?',h1:'Du brauchst mehr Dopamin-Wirkung, aber nicht zu viel. Achte auf die Anzeige „Wirkung am Rezeptor“.',h2:'Äquivalenz-Typ, Levodopa „mittel“, Zeit „wirkt voll“.',ok:()=>nurKrank()&&S.n<=45&&R.s.brady<.12&&R.s.dysk<.12&&(S.ld>0||S.ag)&&S.off<.06,tipp:()=>!nurKrank()||S.n>45?'Stell zuerst eine fortgeschrittene Parkinson-Krankheit ein.':S.off>=.06?'Bitte mit Medikamenten lösen, nicht mit dem Dopamin-Regler.':R.s.dysk>=.12?'Es ist zu viel: Es gibt Überbewegungen.':'Die Bradykinese ist noch da.'},
 {q:'Löse Dyskinesien (Überbewegungen) aus. Mildere sie danach mit einem Medikament, ohne Levodopa zu verringern.',b:'Zu welchem Zeitpunkt nach der Gabe treten sie auf?',h1:'Dyskinesien entstehen, wenn nach langem Mangel zu viel Dopamin auf einmal wirkt.',h2:'Äquivalenz-Typ, Levodopa „viel“ und Dopaminagonist an. Dann Amantadin einschalten.',ok:()=>S.ld>=2&&S.ama&&R.s.dysk>.01&&R.s.dysk<.4,tipp:()=>R.s.dysk<=.01?'Es sind noch keine Dyskinesien da. Erhöhe die Wirkung.':!S.ama?'Gut, die Dyskinesien sind da. Welches Mittel mildert sie?':'Mit Amantadin sollte es bei „viel“ Levodopa klappen.'},
 {q:'Stelle eine OFF-Phase ein: Der Mensch bekommt Levodopa, ist aber trotzdem steif und langsam.',b:'Was bedeutet das für deine Arbeit auf Station?',h1:'Die Menge ist nicht alles. Es gibt noch einen zweiten Regler.',h2:'Levodopa „mittel“ und „Zeit seit der letzten Gabe“ auf „überfällig“.',ok:()=>S.ld>=1&&S.zeit>=2&&R.s.brady>=.38&&nurKrank(),tipp:()=>!S.ld?'Der Mensch soll Levodopa bekommen.':S.zeit<2?'Schau auf die Zeit seit der letzten Gabe.':'Die Bradykinese ist noch zu schwach. Wie viel Nigra ist noch da?'},
 {q:'Finde eine Form, bei der selbst „viel“ Levodopa kaum hilft, obwohl die Rezeptoren nicht besetzt sind.',b:'Vergleiche „Dopamin im Striatum“ und „Wirkung am Rezeptor“: Was fällt auf?',h1:'Such dort, wo auch die Zellen hinter der Synapse untergehen.',h2:'Zum Beispiel MSA-P oder PSP mit Levodopa „viel“.',ok:()=>S.ld===3&&S.zeit===1&&R.block<.1&&R.rec<.6&&R.M>.2&&R.D>.7,tipp:()=>S.ld<3?'Stell Levodopa auf „viel“.':R.block>=.1?'Hier sind die Rezeptoren besetzt. Gesucht ist etwas anderes.':S.zeit!==1?'Die Gabe soll voll wirken.':'Hier hilft Levodopa noch zu gut.'},
 {q:'Ein Mensch mit Parkinson-Krankheit bekommt Levodopa. Zeige, was ein ungeeignetes Mittel gegen Übelkeit anrichtet.',b:'Welche Alternative kennst du?',h1:'Ein häufiges Mittel gegen Übelkeit besetzt Dopamin-Rezeptoren im Gehirn.',h2:'Parkinson-Krankheit, Levodopa „mittel“, dann Metoclopramid (MCP) einschalten.',ok:()=>nurKrank()&&S.ld>0&&S.mcp&&R.M>.12,tipp:()=>!nurKrank()?'Wähle eine Form der Parkinson-Krankheit.':!S.ld?'Schalte zuerst Levodopa ein.':'Welches Mittel gegen Übelkeit ist hier falsch?'},
 {q:'Finde das Krankheitsbild: Die Beine sind stark betroffen, Arme und Gesicht kaum, kein Tremor. Schuld sind viele kleine Infarkte.',b:'Welche Bereiche sind im Gehirnschnitt markiert?',h1:'Man nennt es auch „Lower-Body-Parkinson“.',h2:'Wähle „Vaskulär“ bei den sekundären Syndromen.',ok:()=>S.art==='vask',tipp:()=>'Lies bei den sekundären Syndromen nach: Welches hat mit Gefäßen zu tun?'}
];
const uz={teil:'e',a:AUFG.map(()=>({s:'',h:0,t:''})),v:{},p:PFLEGE.map(()=>-1)};VERST.forEach(v=>uz.v[v.id]='?');
function buildUeben(){const t=$('tab-ueben');t.textContent='';const g=h('div',{cls:'seg',role:'group','aria-label':'Übungsart'},null,t);[['e','Einstellen'],['v','Verstanden?'],['p','Pflege']].forEach(q=>{const b=h('button',{'aria-pressed':uz.teil===q[0]?'true':'false'},q[1],g);b.addEventListener('click',()=>{uz.teil=q[0];buildUeben();t.scrollTop=0;});});
  const L=h('div',null,null,t);if(uz.teil==='e')uEin(L);else if(uz.teil==='v')uVer(L);else uPfl(L);}
function uEin(L){const n=uz.a.filter(a=>a.s==='ok').length;h('p',{cls:'prog'},n+' von '+AUFG.length+' gelöst. Stell alles selbst ein und drück dann „Prüfen“.',L);
  AUFG.forEach((a,i)=>{const z=uz.a[i],c=h('div',{cls:'chk'+(z.s==='ok'?' ok':z.h||z.t?' open':'')},null,L);const q=h('div',{cls:'q'},(i+1)+'. '+a.q,c);if(z.s==='ok')h('span',{cls:'badge'},'✓ gelöst',q);
    const r=h('div',{cls:'row'},null,c);const p=h('button',{cls:'btn primary'},'Prüfen',r);p.addEventListener('click',()=>{const o=a.ok();z.s=o?'ok':z.s;z.t=o?'Richtig eingestellt. Beobachte: '+a.b:'Noch nicht. '+a.tipp();z.o=o;buildUeben();});
    if(z.h<2){const b=h('button',{cls:'btn'},z.h?'Hilfekarte 2':'Hilfekarte',r);b.addEventListener('click',()=>{z.h++;buildUeben();});}
    if(z.t)h('p',{cls:'fb '+(z.o?'ok':'no')},z.t,c);if(z.h>0){const e=h('div',{cls:'help'},null,c);h('p',null,'Hilfe 1: '+a.h1,e);if(z.h>1)h('p',null,'Hilfe 2: '+a.h2,e);}});}
function uVer(L){const n=VERST.filter(v=>uz.v[v.id]==='ok').length;h('p',{cls:'prog'},n+' von '+VERST.length+' Teilen verstanden',L);
  VERST.forEach((v,i)=>{const s=uz.v[v.id],c=h('div',{cls:'chk'+(s==='ok'?' ok':s==='?'?'':' open')},null,L);const q=h('div',{cls:'q'},(i+1)+'. '+v.q,c);h('span',{cls:'badge'},s==='ok'?'✓ verstanden':s==='?'?'offen':'? noch üben',q);const r=h('div',{cls:'row'},null,c);const set=(t,w,cl)=>{const b=h('button',{cls:cl||'btn'},t,r);b.addEventListener('click',()=>{uz.v[v.id]=w;buildUeben();});};set('Ja, verstanden','ok');if(s==='?'||s==='ok')set('Noch nicht','h1');
    if(s==='h1'||s==='h2'){const e=h('div',{cls:'help'},null,c);h('p',null,'Hilfe 1: '+v.h1,e);if(s==='h2')h('p',null,'Hilfe 2: '+v.h2,e);const r2=h('div',{cls:'row'},null,e);v.show.forEach(w=>{const b=h('button',{cls:'btn primary'},w[0],r2);b.addEventListener('click',()=>preset(w[1]));});if(s==='h1'){const b=h('button',{cls:'btn'},'Ich brauche mehr Hilfe',r2);b.addEventListener('click',()=>{uz.v[v.id]='h2';buildUeben();});}}});}
function uPfl(L){const n=uz.p.filter((a,i)=>a===PFLEGE[i][3]).length;h('p',{cls:'prog'},n+' von '+PFLEGE.length+' richtig zugeordnet. Alle Personen sind erfunden.',L);
  PFLEGE.forEach((p,i)=>{const w=uz.p[i],ok=w===p[3],c=h('div',{cls:'chk'+(ok?' ok':w>=0?' open':'')},null,L);h('div',{cls:'q'},(i+1)+'. '+p[1],c);p[2].forEach((a,k)=>{const b=h('button',{cls:'antw'+(w===k?(ok?' richtig':' falsch'):''),'aria-pressed':w===k?'true':'false'},(w===k?(ok?'✓ ':'✕ '):'')+a,c);b.addEventListener('click',()=>{uz.p[i]=k;buildUeben();});});if(w>=0)h('p',{cls:'fb '+(ok?'ok':'no')},ok?p[4]:'Noch nicht. Überleg, was im Körper passiert – die Erklärung am Körper hilft dir.',c);const r=h('div',{cls:'row'},null,c),b=h('button',{cls:'btn'},'Am Körper ansehen',r);b.addEventListener('click',()=>{preset('spaet');if(p[0]==='uebel'||p[0]==='halluz'){S.ld=3;if(p[0]==='halluz')S.ag=true;}neu();zeigSym(p[0]);});});}
function bind(){
  $('nigra').addEventListener('input',e=>{stopVerlauf();const v=+e.target.value;if(S.art==='gesund'&&v<95)S.art='pk_aequ';S.n=v;neu();});
  $('dopa').addEventListener('input',e=>{stopVerlauf();const z=e.target.value/100;S.off=0;rechne();let o=z-R.D;for(let i=0;i<5;i++){S.off=o;rechne();o+=z-R.D;}S.off=o;if(Math.abs(S.off)<.03)S.off=0;neu();});
  $('btnVerlauf').addEventListener('click',verlauf);
  $('btnNormal').addEventListener('click',()=>preset('gesund'));
  $('btnPause').addEventListener('click',()=>{S.paused=!S.paused;syncPause();});$('btnSlow').addEventListener('click',()=>{S.slow=!S.slow;syncPause();});
  document.querySelectorAll('#pk .gk').forEach(c=>{c.addEventListener('click',()=>{if(S.big!==c.dataset.k)setBig(c.dataset.k);});c.querySelector('.gross').addEventListener('click',ev=>{ev.stopPropagation();setBig(S.big===c.dataset.k?'':c.dataset.k);});});
  const sg=(id,f)=>document.querySelectorAll('#pk-'+id+' button').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();f(b.dataset.v);syncSeg();}));
  sg('hirnSeg',v=>{S.hirn=v;$('bHirn').hidden=true;hirnStatisch();});sg('neuSeg',v=>{S.lupe=v;neuWahl();});sg('aktSeg',v=>{S.akt=v;aktT=0;});
  $('btnSchritt').addEventListener('click',ev=>{ev.stopPropagation();if(S.schritt)schrittAus();else{schrittAn();S.paused=false;syncPause();}});$('btnWeiter').addEventListener('click',ev=>{ev.stopPropagation();schrittWeiter();});
  const tb=document.querySelectorAll('#pk .tab');tb.forEach(t=>t.addEventListener('click',()=>tb.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on?'true':'false');$('tab-'+x.dataset.tab).hidden=!on;})));
}
/* =====================================================================
   11. Start
   ===================================================================== */
let lz=null;
function frame(ts){if(lz==null)lz=ts;const r=Math.min(.1,(ts-lz)/1000);if(r<.028)return;lz=ts;if(S.paused)return;
  const d=r*(S.slow?.3:1);verlaufDyn(r);const dn=d*.72,n=Math.max(1,Math.ceil(dn/.012));for(let i=0;i<n;i++)neuLauf(dn/n);
  hirnDyn(d);neuDyn();menschDyn(d);if(SL)SL();}
/* aus dem 3D-Gehirn: der dort eingestellte Wert der Substantia nigra (gehirn.js, Abschnitt 9b), wie am Regler */
const vonGehirn=umg.von==='gehirn'&&Kern.Szenarien.wahl.parkinson;if(vonGehirn){S.n=vonGehirn.n;if(S.n<95)S.art='pk_aequ';}
rechne();buildHirn();buildNeuron();buildMensch();buildUI();bind();setBig('');neu();syncPause();

/* =====================================================================
   12. Anbindung an den Rahmen
   ===================================================================== */
const App = window.ParkinsonApp = { ready: false, zustand: S, werte: () => R, gross: setBig, art: setArt, zeige: preset, symptom: zeigSym, neu: neu, aufgabe: i => AUFG[i].ok() };
organ.bild = function (now) { frame(now); App.ready = true; };
organ.groesse = function () {};
organ.abbauen = function () { if (S.art === 'gesund' || S.art.indexOf('pk_') === 0) Kern.Szenarien.wahl.parkinson = { n: S.n };   /* fuer das 3D-Gehirn */
  umg.bereich.innerHTML = ''; delete window.ParkinsonApp; };
}
Kern.organ('parkinson', organ);
})();
