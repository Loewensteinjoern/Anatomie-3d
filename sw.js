/* ==========================================================================
   Gemeinsamer Kern - Service Worker: Offline-Speicher der App
   Klassischer Worker. Speichert nur die Dateien der App (Liste DATEIEN),
   keine Nutzerdaten und nichts zur Laufzeit. Eine neue Version wartet, bis
   die Seite per Nachricht 'aktivieren' zustimmt; die Seite, die den Worker
   zum ersten Mal anmeldet, bleibt ohne Worker (kein clients.claim).
   VERSION setzt `node tools/version.js` (nach jeder Änderung an einer App-Datei ausführen).
   ========================================================================== */
'use strict';

var VERSION = '17ddf84d483f';
var SPEICHER = 'anatomie-' + VERSION;

/* Dateien der App (relativ zum Ordner von sw.js) */
var DATEIEN = [
  './', 'index.html', 'nephron.html', 'atlas.html', 'app.webmanifest',
  'icons/symbol-180.png', 'icons/symbol-192.png', 'icons/symbol-512.png', 'icons/symbol-maskable-512.png',
  'start/start.css', 'start/start.js', 'start/start-daten.js',
  'core/kern.css', 'core/atlas.css',
  'core/kern.js', 'core/rahmen.js', 'core/export.js', 'core/ar.js', 'core/szenarien.js', 'core/sdf.js', 'core/atlas.js', 'core/offline.js',
  'vendor/three.min.js', 'vendor/GLTFExporter.js',
  'organe/koerper/koerper.js', 'organe/koerper/koerper.css',
  'organe/herz/herz.js', 'organe/herz/herz.css',
  'organe/gehirn/gehirn-form.js', 'organe/gehirn/gehirn-daten.js', 'organe/gehirn/gehirn.js', 'organe/gehirn/gehirn.css', 'organe/gehirn/neuron-daten.js', 'organe/gehirn/neuron-schema.js', 'organe/gehirn/neuron.js', 'organe/gehirn/neuron.css', 'organe/gehirn/parkinson-daten.js', 'organe/gehirn/parkinson.js', 'organe/gehirn/parkinson.css',
  'organe/skelett/skelett-form.js', 'organe/skelett/skelett-daten.js', 'organe/skelett/skelett.js', 'organe/skelett/skelett.css', 'organe/skelett/knochen-daten.js', 'organe/skelett/knochen.js', 'organe/skelett/knochen.css',
  'organe/leber/leber-form.js', 'organe/leber/leber.js', 'organe/leber/leber.css', 'organe/leber/laeppchen.js', 'organe/leber/laeppchen.css',
  'organe/verdauung/verdauung-form.js', 'organe/verdauung/magen.js', 'organe/verdauung/magen.css', 'organe/verdauung/darm.js', 'organe/verdauung/darm.css', 'organe/verdauung/zotte.js', 'organe/verdauung/zotte.css',
  'organe/lunge/lunge-form.js', 'organe/lunge/lunge.js', 'organe/lunge/lunge.css', 'organe/lunge/alveole.js', 'organe/lunge/alveole.css', 'organe/niere/niere-form.js', 'organe/niere/niere.js', 'organe/niere/niere.css', 'organe/niere/nephron.js', 'organe/niere/nephron.css'
];

/* Absolute Adressen der Dateien, einmal vorberechnet */
var ADRESSEN = {};
DATEIEN.forEach(function (d) { ADRESSEN[new URL(d, self.registration.scope).href] = true; });

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SPEICHER).then(function (c) {
    /* am HTTP-Cache vorbei, damit nach einem Update keine alten Dateien gespeichert werden */
    return c.addAll(DATEIEN.map(function (d) { return new Request(d, { cache: 'reload' }); }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (namen) {
    return Promise.all(namen.filter(function (n) {
      return n.indexOf('anatomie-') === 0 && n !== SPEICHER;
    }).map(function (n) { return caches.delete(n); }));
  }));
});

self.addEventListener('message', function (e) {
  if (e.data === 'aktivieren') self.skipWaiting();
});

self.addEventListener('fetch', function (e) {
  var q = e.request;
  if (q.method !== 'GET') return;
  var u = new URL(q.url);
  if (u.origin !== self.location.origin) return;
  var url = u.origin + u.pathname;
  if (!ADRESSEN[url]) return;
  e.respondWith(caches.open(SPEICHER).then(function (c) {
    return c.match(url);
  }).then(function (r) {
    return r || fetch(q);
  }));
});
