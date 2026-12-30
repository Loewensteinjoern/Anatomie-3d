/* ==========================================================================
   Gehirn (Organ-Modul): Aufbau, Blutversorgung und Schlaganfall nach Jörns
   Gehirn-Modell (gehirn-3d.html, Version 3.0): Rindenfelder, innere Strukturen,
   Arterien mit strömendem Blut, Zerlegen, Schnitt, Verschluss und Blutung im
   Zeitraffer, Therapie, Pflege, Symptome, Aufgaben.
   Klassisches Skript (kein Modul), gebunden an window.THREE (r128) und Kern;
   Form und Lage: gehirn-form.js, Modelldaten: gehirn-daten.js (erst beim Öffnen).
   Koordinaten der Modelldaten: mm, x = rechte Körperseite, y = vorn, z = oben.
   ========================================================================== */
(function () {
'use strict';

/* =====================================================================
   1. Texte (von Jörn, unverändert aus dem Gehirn-Modell; Änderungen nur mit ihm)
   ===================================================================== */
var TEILE = { A: 'Stirn-Scheitel-Teil', B: 'Schläfen-Hinterhaupt-Teil', C: 'Hirnstamm mit Stammganglien und Insel', D: 'Kleinhirnhälfte' },
  AREALE = {
    'Primär-motorische Rinde': {
      lage: 'Gyrus praecentralis, direkt vor der Zentralfurche (Stirnlappen).',
      aufgabe: 'Startet willkürliche Bewegungen der Gegenseite. Jeder Körperteil hat ein eigenes Feld: Bein oben und innen, Arm und Gesicht weiter seitlich.',
      ausfall: 'Lähmung (Parese) der Gegenseite – seitlich betont an Gesicht und Arm, oben und innen betont am Bein.',
    },
    'Primär-somatosensible Rinde': {
      lage: 'Gyrus postcentralis, direkt hinter der Zentralfurche (Scheitellappen).',
      aufgabe: 'Nimmt Berührung, Druck, Temperatur, Schmerz und Lage der Gelenke der Gegenseite wahr.',
      ausfall: 'Gefühlsstörung (Hypästhesie, Missempfindungen) der Gegenseite.',
    },
    'Prämotorische Rinde': {
      lage: 'Stirnlappen, vor der primär-motorischen Rinde; enthält das frontale Augenfeld.',
      aufgabe: 'Plant und ordnet Bewegungsabläufe; das frontale Augenfeld wendet den Blick zur Gegenseite.',
      ausfall: 'Störung geplanter Bewegungsfolgen (Apraxie); Blickwendung zur Seite des Herdes (Herdblick).',
    },
    'Broca-Areal': {
      lage: 'Untere Stirnwindung links (bei den meisten Menschen die sprachdominante Seite).',
      aufgabe: 'Sprachproduktion: Wörter und Sätze bilden, Sprechbewegungen planen.',
      ausfall: 'Broca-Aphasie (motorische Aphasie): stockende, mühsame Sprache im Telegrammstil; das Verstehen ist weitgehend erhalten.',
    },
    'Gyrus frontalis inferior (rechts)': {
      lage: 'Untere Stirnwindung rechts, Gegenstück zum Broca-Areal.',
      aufgabe: 'Sprachmelodie (Prosodie) und Gefühlston beim Sprechen.',
      ausfall: 'Monotone, gefühlsarm klingende Sprache.',
    },
    'Präfrontale Rinde': {
      lage: 'Vorderer Stirnlappen.',
      aufgabe: 'Planen, Antrieb, Aufmerksamkeit, Verhalten steuern, Persönlichkeit.',
      ausfall: 'Antriebsminderung, Enthemmung, Wesensänderung, Konzentrationsstörung.',
    },
    'Orbitofrontale Rinde': {
      lage: 'Unterseite des Stirnlappens über den Augenhöhlen.',
      aufgabe: 'Gefühle und Belohnung bewerten, soziales Verhalten.',
      ausfall: 'Enthemmung, Distanzlosigkeit, Fehleinschätzung sozialer Situationen.',
    },
    'Supplementär-motorisches Areal': {
      lage: 'Innenfläche des Stirnlappens, vor dem Lobulus paracentralis.',
      aufgabe: 'Startet und koordiniert komplexe Bewegungen beider Seiten, auch den Sprechbeginn.',
      ausfall: 'Bewegungs- und Sprechbeginn erschwert, Antriebsarmut.',
    },
    'Lobulus paracentralis': {
      lage: 'Innenfläche, Fortsetzung von motorischer und sensibler Rinde.',
      aufgabe: 'Bewegung und Gefühl von Bein und Fuß der Gegenseite; beteiligt an der Blasenkontrolle.',
      ausfall: 'Beinbetonte Lähmung und Gefühlsstörung der Gegenseite, Harninkontinenz – typisch beim Infarkt der A. cerebri anterior.',
    },
    'Gyrus cinguli': {
      lage: 'Innenfläche, bogenförmig über dem Balken (limbisches System).',
      aufgabe: 'Gefühle, Antrieb, Aufmerksamkeit, Bewertung von Schmerz.',
      ausfall: 'Antriebslosigkeit bis zum Verstummen, Gefühlsabstumpfung.',
    },
    'Primäre Hörrinde': {
      lage: 'Obere Schläfenwindung, Querwindungen tief in der Sylvischen Furche.',
      aufgabe: 'Hören von Tönen und Lautstärke – jede Seite bekommt Signale von beiden Ohren.',
      ausfall: 'Einseitig kaum Hörverlust; beidseitig Rindentaubheit.',
    },
    'Wernicke-Areal': {
      lage: 'Hinterer Teil der oberen Schläfenwindung links.',
      aufgabe: 'Sprachverständnis: Gehörtes und Gelesenes verstehen.',
      ausfall: 'Wernicke-Aphasie (sensorische Aphasie): flüssige, aber inhaltsarme Sprache mit Wortverwechslungen; das Verstehen ist schwer gestört, Fehler werden oft nicht bemerkt.',
    },
    'Gyrus temporalis superior (hinten, rechts)': {
      lage: 'Hintere obere Schläfenwindung rechts, Gegenstück zum Wernicke-Areal.',
      aufgabe: 'Sprachmelodie, Musik und Geräusche verstehen.',
      ausfall: 'Gefühlston von Sprache und Musik wird schlechter erkannt.',
    },
    'Gyrus temporalis superior (vorn)': {
      lage: 'Vorderer Teil der oberen Schläfenwindung.',
      aufgabe: 'Verarbeitung von Geräuschen und Sprache.',
      ausfall: 'Störungen im Erkennen von Geräuschen und Wörtern.',
    },
    'Gyrus temporalis medius und inferior': {
      lage: 'Seitliche und untere Schläfenwindungen.',
      aufgabe: 'Wortbedeutungen, Erkennen von Gegenständen, Gedächtnis für Wissen.',
      ausfall: 'Wortfindungs- und Erkennungsstörungen.',
    },
    Temporalpol: {
      lage: 'Vordere Spitze des Schläfenlappens.',
      aufgabe: 'Wissen über Personen und Begriffe, Verknüpfung mit Gefühlen.',
      ausfall: 'Personen und Begriffe werden schlechter zugeordnet.',
    },
    'Basaler Schläfenlappen': {
      lage: 'Unterseite des Schläfenlappens (Gyrus fusiformis).',
      aufgabe: 'Gesichter, Farben und Gegenstände erkennen.',
      ausfall: 'Gesichtsblindheit (Prosopagnosie), gestörtes Farbsehen.',
    },
    'Gyrus parahippocampalis': {
      lage: 'Innenseite unten, neben dem Hippocampus, vorn mit der Hakenwindung (Uncus).',
      aufgabe: 'Zugang zum Gedächtnis, Orientierung im Raum; Uncus: Riechen.',
      ausfall: 'Merkfähigkeits- und Orientierungsstörung.',
    },
    'Gyrus supramarginalis': {
      lage: 'Scheitellappen, um das hintere Ende der Sylvischen Furche.',
      aufgabe: 'Verknüpft Fühlen, Sprache und Handeln.',
      ausfall: 'Links: Störung beim Nachsprechen und Handeln (Apraxie); rechts: gestörte Körperwahrnehmung.',
    },
    'Gyrus angularis': {
      lage: 'Scheitellappen, um das Ende der oberen Schläfenfurche.',
      aufgabe: 'Links: Lesen, Schreiben, Rechnen. Rechts: Aufmerksamkeit für den Raum.',
      ausfall: 'Links: Lese-, Schreib- und Rechenstörung. Rechts: Neglect – die linke Raum- und Körperhälfte wird nicht beachtet.',
    },
    'Lobulus parietalis superior': {
      lage: 'Oberer Scheitellappen, über der Intraparietalfurche.',
      aufgabe: 'Raumwahrnehmung, Greifen unter Sichtkontrolle, Körperschema.',
      ausfall: 'Fehlgreifen (optische Ataxie); rechts auch Neglect.',
    },
    Precuneus: {
      lage: 'Innenfläche des Scheitellappens.',
      aufgabe: 'Vorstellung, Selbstwahrnehmung, Erinnerung an Erlebtes.',
      ausfall: 'Störungen der Vorstellung und Orientierung.',
    },
    'Primäre Sehrinde': {
      lage: 'Hinterhauptlappen an der Calcarinafurche und am Hinterhauptpol.',
      aufgabe: 'Empfängt die Sehbahn: Die rechte Sehrinde sieht das linke Gesichtsfeld und umgekehrt.',
      ausfall: 'Homonyme Hemianopsie: Ausfall derselben Gesichtsfeldhälfte auf beiden Augen zur Gegenseite – typisch beim Infarkt der A. cerebri posterior.',
    },
    'Visuelle Assoziationsrinde': {
      lage: 'Übriger Hinterhauptlappen.',
      aufgabe: 'Formen, Bewegung und Farben verarbeiten.',
      ausfall: 'Gesehenes wird nicht erkannt (visuelle Agnosie).',
    },
    Inselrinde: {
      lage: 'Tief in der Sylvischen Furche, von Stirn-, Scheitel- und Schläfenlappen überdeckt.',
      aufgabe: 'Geschmack, Körperempfinden (Herzschlag, Hunger, Schmerz), Gefühle, Schlucken, Sprechmotorik.',
      ausfall: 'Schluck- und Geschmacksstörung, Sprechstörung, Schwankungen von Herzrhythmus und Blutdruck.',
    },
    Kleinhirnhemisphäre: {
      lage: 'Seitlicher Teil des Kleinhirns.',
      aufgabe: 'Feinabstimmung von Bewegungen derselben Körperseite.',
      ausfall: 'Ataxie, Zittern bei Zielbewegungen (Intentionstremor), Fallneigung zur Seite des Herdes, verwaschene Sprache.',
    },
    Kleinhirnwurm: {
      lage: 'Mittlerer Teil des Kleinhirns (Vermis).',
      aufgabe: 'Gleichgewicht, Rumpfhaltung, Gang, Augenbewegungen.',
      ausfall: 'Rumpf- und Gangataxie (breitbeinig, schwankend), Nystagmus, Schwindel.',
    },
    Mittelhirn: {
      lage: 'Oberster Abschnitt des Hirnstamms.',
      aufgabe: 'Augenbewegungen (Hirnnerven III und IV), Pupillenreflex, Wachheit, Bewegungssteuerung (Substantia nigra).',
      ausfall: 'Doppelbilder, Pupillenstörung, Bewusstseinsstörung.',
    },
    'Brücke (Pons)': {
      lage: 'Mittlerer Abschnitt des Hirnstamms, vorn gewölbt.',
      aufgabe: 'Bahnen zwischen Großhirn, Kleinhirn und Rückenmark; Kerne der Hirnnerven V bis VIII; Mitsteuerung der Atmung.',
      ausfall: 'Lähmungen bis zur Tetraplegie, Gesichtslähmung, Schwindel; Locked-in-Syndrom bei Basilaristhrombose.',
    },
    'Verlängertes Mark (Medulla oblongata)': {
      lage: 'Unterster Abschnitt des Hirnstamms, Übergang ins Rückenmark.',
      aufgabe: 'Atem- und Kreislaufzentrum, Schlucken, Husten, Erbrechen; Hirnnerven IX bis XII.',
      ausfall: 'Schluckstörung, Heiserkeit, Atemstörung; seitlicher Infarkt: Schwindel, Schluckstörung, gekreuzte Gefühlsstörung.',
    },
    'Sehnerv und Sehbahn': {
      lage: 'Sehnerven, Sehnervenkreuzung (Chiasma) und Sehbahnen an der Hirnbasis.',
      aufgabe: 'Leiten die Sehinformation; im Chiasma kreuzen die Fasern der inneren (nasalen) Netzhauthälften.',
      ausfall: 'Gesichtsfeldausfälle je nach Ort, z. B. beidseits außen bei Druck auf das Chiasma (Hypophysentumor).',
    },
    Hirnnerven: {
      lage: 'Treten am Hirnstamm und an der Hirnbasis aus.',
      aufgabe: 'Versorgen Kopf und Hals: Augenbewegung, Gesicht, Hören, Gleichgewicht, Schlucken, Zunge.',
      ausfall: 'Ausfall der jeweiligen Funktion, z. B. Doppelbilder, Schluckstörung.',
    },
    Hypophyse: {
      lage: 'Hirnanhangsdrüse unter dem Zwischenhirn, am Hypophysenstiel.',
      aufgabe: 'Hormonzentrale (Wachstum, Schilddrüse, Nebenniere, Geschlechtsorgane, ADH aus dem Hinterlappen).',
      ausfall: 'Hormonstörungen, z. B. Diabetes insipidus bei ADH-Mangel.',
    },
    'Hypothalamus und Mammillarkörper': {
      lage: 'Boden des Zwischenhirns hinter der Sehnervenkreuzung.',
      aufgabe: 'Temperatur, Hunger, Durst, Schlaf-Wach-Rhythmus, Hormonsteuerung; Mammillarkörper: Gedächtnis.',
      ausfall: 'Störungen von Temperatur und Wasserhaushalt, Gedächtnisstörung.',
    },
    'Riechkolben und Riechbahn': {
      lage: 'Unterseite des Stirnlappens in der Riechfurche.',
      aufgabe: 'Riechen.',
      ausfall: 'Riechverlust (Anosmie), z. B. nach Schädel-Hirn-Trauma.',
    },
    'Zwischenhirn (Schnittfläche)': {
      lage: 'Thalamus und Hypothalamus im Anschnitt.',
      aufgabe: 'Umschaltstelle der Sinnesbahnen und Steuerzentrale für Hormone und Körperfunktionen.',
      ausfall: 'Siehe Thalamus und Hypothalamus.',
    },
  },
  INNEN = {
    Ventrikel: { name: 'Ventrikelsystem', col: [102, 158, 230] },
    Thalamus: { name: 'Thalamus', col: [115, 184, 107] },
    Nucleus_caudatus: { name: 'Nucleus caudatus (Schweifkern)', col: [153, 115, 204] },
    Putamen: { name: 'Putamen', col: [235, 140, 77] },
    Globus_pallidus: { name: 'Globus pallidus', col: [247, 199, 115] },
    Capsula_interna: { name: 'Capsula interna (innere Kapsel)', col: [255, 230, 140] },
    Claustrum: { name: 'Claustrum', col: [140, 128, 122] },
    Hippocampus: { name: 'Hippocampus', col: [219, 128, 173] },
    Amygdala: { name: 'Amygdala (Mandelkern)', col: [237, 168, 140] },
    Fornix: { name: 'Fornix', col: [250, 235, 184] },
    Balken: { name: 'Balken (Corpus callosum)', col: [250, 250, 242] },
    Commissura_anterior: { name: 'Commissura anterior', col: [250, 250, 242] },
    Nucleus_ruber: { name: 'Nucleus ruber (roter Kern)', col: [209, 107, 102] },
    Substantia_nigra: { name: 'Substantia nigra', col: [56, 46, 43] },
    Nucleus_olivaris: { name: 'Nucleus olivaris (Olivenkern)', col: [158, 140, 128] },
    Nucleus_dentatus: { name: 'Nucleus dentatus', col: [184, 107, 82] },
  },
  INNEN_INFO = {
    Ventrikel: {
      aufgabe: 'Hohlräume mit Hirnwasser (Liquor). Der Plexus choroideus bildet etwa 500 ml am Tag; der Liquor polstert und versorgt das Gehirn.',
      ausfall: 'Abflussstörung: Aufstau (Hydrozephalus) mit Hirndruck. Hirnblutungen können in die Ventrikel einbrechen.',
      gefaess: 'Plexus über A. choroidea anterior und posterior.',
    },
    Thalamus: {
      aufgabe: '„Tor zum Bewusstsein“: Umschaltstelle fast aller Sinnesbahnen zur Großhirnrinde.',
      ausfall: 'Gefühlsstörung der ganzen Gegenseite, Thalamusschmerz, Bewusstseinsstörung.',
      gefaess: 'Aa. thalamoperforantes und thalamogeniculatae (A. cerebri posterior), A. communicans posterior.',
    },
    Nucleus_caudatus: {
      aufgabe: 'Basalganglion: Auswahl von Bewegungen, Lernen, Antrieb.',
      ausfall: 'Bewegungsstörungen, Antriebsstörung.',
      gefaess: 'Kopf: A. recurrens (Heubner); Körper: Aa. lenticulostriatae.',
    },
    Putamen: {
      aufgabe: 'Basalganglion: steuert mit Dopamin aus der Substantia nigra Umfang und Fluss von Bewegungen.',
      ausfall: 'Bewegungsstörungen; häufigster Ort der Massenblutung bei Bluthochdruck.',
      gefaess: 'Aa. lenticulostriatae (A. cerebri media).',
    },
    Globus_pallidus: {
      aufgabe: 'Ausgangskern der Basalganglien: bremst oder bahnt Bewegungen.',
      ausfall: 'Bewegungsstörungen.',
      gefaess: 'Aa. lenticulostriatae, A. choroidea anterior.',
    },
    Capsula_interna: {
      aufgabe: 'Engstelle aller Bahnen zwischen Rinde und Hirnstamm/Rückenmark; im hinteren Schenkel verläuft die Pyramidenbahn.',
      ausfall: 'Schon ein kleiner Infarkt (lakunär) kann eine vollständige Halbseitenlähmung der Gegenseite auslösen.',
      gefaess: 'Oben: Aa. lenticulostriatae; hinterer Schenkel unten: A. choroidea anterior; vorderer Schenkel: A. recurrens (Heubner).',
    },
    Claustrum: {
      aufgabe: 'Dünne graue Schicht unter der Insel mit Verbindungen zu vielen Rindenfeldern; die Aufgabe ist nicht vollständig geklärt.',
      ausfall: '–',
      gefaess: 'Inseläste der A. cerebri media.',
    },
    Hippocampus: {
      aufgabe: 'Gedächtnis: neue Inhalte speichern, räumliche Orientierung. Sehr empfindlich für Sauerstoffmangel.',
      ausfall: 'Merkfähigkeitsstörung, beidseitig schwer; früh betroffen bei Alzheimer-Demenz.',
      gefaess: 'A. choroidea anterior, A. cerebri posterior.',
    },
    Amygdala: {
      aufgabe: 'Bewertet Gefühle, besonders Angst und Bedrohung; emotionales Gedächtnis.',
      ausfall: 'Veränderte Angst- und Gefühlsreaktionen.',
      gefaess: 'A. choroidea anterior, A. cerebri media.',
    },
    Fornix: {
      aufgabe: 'Faserbündel vom Hippocampus zu den Mammillarkörpern (Gedächtnis-Schaltkreis).',
      ausfall: 'Gedächtnisstörung.',
      gefaess: 'A. cerebri anterior (Balkenäste), A. choroidea.',
    },
    Balken: {
      aufgabe: 'Größte Querverbindung der beiden Hirnhälften.',
      ausfall: 'Austausch zwischen den Hirnhälften gestört (Diskonnektion).',
      gefaess: 'A. pericallosa (A. cerebri anterior), hinten Äste der A. cerebri posterior.',
    },
    Commissura_anterior: {
      aufgabe: 'Kleine Querverbindung, v. a. zwischen den Schläfenlappen und für das Riechen.',
      ausfall: '–',
      gefaess: 'A. cerebri anterior.',
    },
    Nucleus_ruber: {
      aufgabe: 'Kern im Mittelhirn, Teil der Bewegungsschleife mit dem Kleinhirn.',
      ausfall: 'Zittern und Ataxie.',
      gefaess: 'Äste der A. cerebri posterior.',
    },
    Substantia_nigra: {
      aufgabe: 'Bildet Dopamin für die Basalganglien.',
      ausfall: 'Untergang der Zellen: Parkinson-Krankheit (Rigor, Tremor, Akinese).',
      gefaess: 'Äste der A. cerebri posterior und A. basilaris.',
    },
    Nucleus_olivaris: {
      aufgabe: 'Untere Olive: Schaltstation zum Kleinhirn, Bewegungslernen.',
      ausfall: 'Koordinationsstörung.',
      gefaess: 'A. vertebralis.',
    },
    Nucleus_dentatus: {
      aufgabe: 'Größter Kleinhirnkern, Ausgang zu Thalamus und Großhirn für Zielbewegungen.',
      ausfall: 'Intentionstremor, Ataxie.',
      gefaess: 'A. superior cerebelli.',
    },
  },
  VERSORGT = {
    ICA: {
      versorgt: 'Über A. cerebri media und anterior den größten Teil des Großhirns derselben Seite, außerdem das Auge (A. ophthalmica).',
    },
    ACA: { versorgt: 'Innenfläche von Stirn- und Scheitellappen, einen Streifen über die Mantelkante (Beinregion) und den Balken.' },
    MCA: {
      versorgt: 'Außenfläche von Stirn-, Scheitel- und Schläfenlappen mit den Sprachzentren, die Insel; über tiefe Äste Basalganglien und Capsula interna.',
    },
    PCA: { versorgt: 'Hinterhauptlappen mit der Sehrinde, Unterseite des Schläfenlappens, Hippocampus, Thalamus und Mittelhirn.' },
    SCA: { versorgt: 'Oberseite des Kleinhirns, Nucleus dentatus, Teile von Brücke und Mittelhirn.' },
    AICA: { versorgt: 'Vordere Unterseite des Kleinhirns, seitliche untere Brücke, Innenohr.' },
    PICA: { versorgt: 'Hintere Unterseite des Kleinhirns und seitliche Medulla oblongata .' },
    BA: { versorgt: 'Brücke, Mittelhirn, Kleinhirn und über die Aa. cerebri posteriores das hintere Großhirn.' },
    VA: { versorgt: 'Medulla oblongata und über die PICA das Kleinhirn; beide vereinigen sich zur A. basilaris.' },
    PCOM: { versorgt: 'Verbindet Carotis- und Vertebralis-Kreislauf; kleine Äste zu Thalamus und Hypothalamus.' },
    ACOM: { versorgt: 'Verbindet beide Aa. cerebri anteriores (Umgehungskreislauf); häufiger Ort von Aneurysmen.' },
    ACHA: { versorgt: 'Unteren hinteren Schenkel der Capsula interna, Plexus choroideus, Hippocampus, Sehbahn.' },
    HEUB: { versorgt: 'Kopf des Nucleus caudatus und vorderen Schenkel der Capsula interna.' },
    LSA: { versorgt: 'Putamen, Globus pallidus, oberen Teil der Capsula interna und Nucleus caudatus – Endarterien ohne Umgehungskreislauf.' },
    TPA: { versorgt: 'Vorderen und inneren Thalamus sowie Mittelhirn.' },
    TGA: { versorgt: 'Hinteren und seitlichen Thalamus.' },
    PONT: { versorgt: 'Mittlere (paramediane) Anteile der Brücke.' },
  };
function klinik(i, e) {
  let t = i.name,
    n = i.terr,
    s = (r, a) => ({ titel: r, text: a });
  return e
    ? n === 'ICA'
      ? s(
          'Verschluss der A. carotis interna',
          'Ob ein Infarkt entsteht, hängt vom Umgehungskreislauf ab: Über den Circulus arteriosus Willisii (A. communicans anterior und posterior) kann die Gegenseite oder die A. basilaris einspringen. Reicht er nicht, stirbt das Gebiet von A. cerebri media und anterior ab. Warnzeichen vorher: kurze einseitige Erblindung (Amaurosis fugax), weil die Augenarterie aus der A. carotis interna kommt.',
        )
      : t.includes('M1')
        ? s(
            'Verschluss der A. cerebri media (Hauptstamm M1)',
            'Je näher der Verschluss am Abgang liegt, desto größer der Infarkt: Liegt er vor den Abgängen der Aa. lenticulostriatae, sterben auch Stammganglien und innere Kapsel ab (Media-Totalinfarkt). Typisch: Lähmung und Gefühlsstörung der Gegenseite, Gesicht und Arm stärker als Bein, Blick zur kranken Seite, links Aphasie, rechts Neglect. Große Infarkte schwellen in den ersten Tagen an (maligner Mediainfarkt): Lebensgefahr durch Hirndruck.',
          )
        : t.includes('M2 superior')
          ? s(
              'Verschluss des oberen Mediaastes',
              'Betrifft Stirn- und vordere Scheitelregion: Lähmung von Gesicht und Arm der Gegenseite, links Broca-Aphasie (stockendes, mühsames Sprechen, Verstehen besser erhalten).',
            )
          : t.includes('M2 inferior')
            ? s(
                'Verschluss des unteren Mediaastes',
                'Betrifft Schläfen- und hinteren Scheitellappen: links Wernicke-Aphasie (flüssiges, inhaltlich gestörtes Sprechen, Verstehen schwer gestört), rechts Neglect; oft Gesichtsfeldausfall oben zur Gegenseite. Lähmung meist gering.',
              )
            : n === 'MCA'
              ? s('Verschluss eines Rindenastes der A. cerebri media', 'Kleiner, umschriebener Rindeninfarkt. Die Ausfälle hängen genau von der betroffenen Windung ab (siehe Liste).')
              : n === 'ACA'
                ? s(
                    'Infarkt der A. cerebri anterior',
                    'Betrifft die Innenfläche von Stirn- und Scheitellappen: beinbetonte Lähmung und Gefühlsstörung der Gegenseite, Blasenstörung (Inkontinenz), Antriebsmangel bis zum Mutismus, Greifreflexe. Ein Verschluss der A1 wird oft über die A. communicans anterior ausgeglichen.',
                  )
                : n === 'ACOM'
                  ? s(
                      'Verschluss der A. communicans anterior',
                      'Ein reines Verbindungsgefäß: Fällt es aus, fließt das Blut weiter auf seinen normalen Wegen. Klinisch wichtiger: Hier sitzen die meisten Aneurysmen (Ursache einer Subarachnoidalblutung).',
                    )
                  : n === 'PCOM'
                    ? s(
                        'Verschluss der A. communicans posterior',
                        'Verbindungsgefäß zwischen vorderem und hinterem Kreislauf; ein Verschluss allein bleibt meist folgenlos. Ein Aneurysma hier kann den N. oculomotorius drücken (weite Pupille, hängendes Lid).',
                      )
                    : n === 'PCA'
                      ? s(
                          'Infarkt der A. cerebri posterior',
                          'Leitsymptom: homonyme Hemianopsie zur Gegenseite (die gegenüberliegende Hälfte des Gesichtsfelds beider Augen fehlt). Dazu je nach Ausdehnung Gedächtnisstörung (Hippocampus), Lesestörung (links) oder bei Thalamusbeteiligung Gefühlsstörung der Gegenseite.',
                        )
                      : n === 'LSA' || n === 'HEUB' || n === 'ACHA'
                        ? s(
                            'Lakunärer Infarkt (Verschluss einer tiefen Endarterie)',
                            'Die tiefen Äste sind Endarterien ohne Umgehungskreislauf: Das Gebiet ist klein, stirbt aber schnell ab. Weil in der inneren Kapsel alle Bahnen eng gebündelt laufen, kann schon ein Infarkt von wenigen Millimetern eine vollständige Halbseitenlähmung auslösen (rein motorischer Schlaganfall). Häufigste Ursache: Bluthochdruck und Diabetes schädigen die kleinen Gefäße (Mikroangiopathie).',
                          )
                        : n === 'TPA' || n === 'TGA'
                          ? s(
                              'Thalamusinfarkt',
                              'Gefühlsstörung der ganzen Gegenseite, später manchmal brennende Schmerzen (Thalamusschmerz). Bei den vorderen und mittleren Ästen auch Bewusstseins-, Gedächtnis- und Antriebsstörungen.',
                            )
                          : n === 'PONT'
                            ? s(
                                'Paramedianer Brückeninfarkt',
                                'Lähmung der Gegenseite (Pyramidenbahn in der Brücke), oft mit Sprechstörung (Dysarthrie) und Ungeschicklichkeit. Hirnnervenausfälle auf der gleichen Seite möglich (gekreuztes Syndrom).',
                              )
                            : n === 'BA'
                              ? s(
                                  'Basilaristhrombose',
                                  'Lebensbedrohlich: Bewusstseinsstörung bis Koma, Lähmung aller vier Gliedmaßen, Doppelbilder, Schluck- und Sprechstörung, Atemstörung. Schlimmste Form: Locked-in-Syndrom (wach, aber nur Augenbewegungen nach oben möglich). Beginnt oft mit Schwindel und Sehstörungen. Ohne Wiedereröffnung meist tödlich.',
                                )
                              : n === 'VA' || n === 'PICA'
                                ? s(
                                    'Infarkt im seitlichen verlängerten Mark (Medulla oblongata)',
                                    'Gleiche Seite: Horner-Syndrom (enge Pupille, hängendes Lid), Gefühlsstörung im Gesicht, Gangunsicherheit und Ataxie, Schluck- und Sprechstörung, Heiserkeit. Gegenseite: Schmerz- und Temperaturempfinden am Körper gestört. Dazu Drehschwindel, Übelkeit, Erbrechen, Schluckauf. Pflege: hohe Aspirationsgefahr, Schluckscreening vor jeder Nahrung. Bei Verschluss der A. vertebralis springt oft die Gegenseite über die A. basilaris ein.',
                                  )
                                : n === 'AICA'
                                  ? s(
                                      'Infarkt der A. inferior anterior cerebelli',
                                      'Drehschwindel, Gangunsicherheit, Ataxie und Hörverlust auf der gleichen Seite, oft Gesichtslähmung (peripher) gleichseitig.',
                                    )
                                  : n === 'SCA'
                                    ? s(
                                        'Infarkt der A. superior cerebelli',
                                        'Ataxie der gleichen Seite (Kleinhirn wirkt auf dieselbe Körperseite), Gangunsicherheit, verwaschene Sprache. Große Kleinhirninfarkte schwellen an und können Hirnstamm und 4. Ventrikel zusammendrücken: Lebensgefahr, dann Entlastungsoperation.',
                                      )
                                    : s('Infarkt', 'Ausfälle siehe Liste.')
    : null;
}
function blutungsart(i) {
  let e = i.terr,
    t = i.kind;
  return t === 'basal' ? 'sab' : e === 'LSA' || e === 'HEUB' || e === 'ACHA' ? 'putamen' : e === 'TPA' || e === 'TGA' ? 'thalamus' : e === 'PONT' ? 'pons' : t === 'kleinhirn' ? 'kleinhirn' : 'lobaer';
}
var BLUTUNG = {
    sab: {
      titel: 'Subarachnoidalblutung (SAB)',
      vend: 0,
      text: 'Ein Aneurysma an der Hirnbasis ist geplatzt; das Blut verteilt sich im Liquorraum um das Gehirn (rot an der Hirnbasis). Leitsymptom: plötzlicher, stärkster Kopfschmerz („Vernichtungskopfschmerz“), Nackensteife (Meningismus), Übelkeit, Bewusstseinsstörung. Herdsymptome fehlen oft. Gefahren in den nächsten Tagen: Nachblutung, Aufstau des Liquors (Hydrozephalus) und Gefäßkrämpfe (Vasospasmus, etwa Tag 4–14) mit späten Infarkten.',
    },
    putamen: {
      titel: 'Stammganglienblutung (Putamen)',
      vend: 30,
      text: 'Häufigste Massenblutung bei langjährigem Bluthochdruck: Eine kleine tiefe Arterie reißt. Das Hämatom zerstört Putamen und innere Kapsel: Halbseitenlähmung und Gefühlsstörung der Gegenseite, Blick zur Seite der Blutung, links Aphasie. Kann in die Ventrikel einbrechen (Hydrozephalus, dann externe Ventrikeldrainage).',
    },
    thalamus: {
      titel: 'Thalamusblutung',
      vend: 15,
      text: 'Typische Hochdruckblutung: Gefühlsstörung und Lähmung der Gegenseite, oft Bewusstseinsstörung. Bricht häufig in den 3. Ventrikel ein (Hydrozephalus).',
    },
    pons: {
      titel: 'Ponsblutung',
      vend: 7,
      text: 'Schon kleine Blutungen in der Brücke sind lebensbedrohlich: Koma, Lähmung aller Gliedmaßen, stecknadelkopfgroße Pupillen, Atemstörung, Fieber.',
    },
    kleinhirn: {
      titel: 'Kleinhirnblutung',
      vend: 16,
      text: 'Kopfschmerz im Hinterkopf, Drehschwindel, Erbrechen, Gangunsicherheit. Gefahr: Das Hämatom drückt auf Hirnstamm und 4. Ventrikel. Dann ist eine Operation lebensrettend.',
    },
    lobaer: {
      titel: 'Lobäre Blutung (Hirnlappen)',
      vend: 40,
      text: 'Blutung im Marklager eines Hirnlappens, bei älteren Menschen oft durch Amyloid-Angiopathie, sonst Gefäßfehlbildung oder Blutverdünner. Die Ausfälle hängen vom Lappen ab (siehe Liste); häufig epileptische Anfälle.',
    },
  },
  THERAPIE = {
    ct: 'Die Bildgebung (CT oder MRT mit Gefäßdarstellung) ist der erste Schritt: Erst wenn eine Blutung ausgeschlossen ist, darf lysiert werden. Die Gefäßdarstellung zeigt, ob ein großes Gefäß verschlossen ist (dann Thrombektomie).',
    lyse: 'Medikament löst das Gerinnsel auf: Alteplase (Actilyse®) oder Tenecteplase (Metalyse®). Zugelassen bis 4,5 Stunden nach Symptombeginn; bis 9 Stunden oder bei unbekanntem Beginn nur, wenn die Bildgebung noch rettbares Gewebe zeigt (Mismatch). Vor der Lyse Blutdruck unter 185/110 mmHg. Wirkt gut bei kleinen Gerinnseln, öffnet große Gefäße (A. carotis interna, Media-Hauptstamm, A. basilaris) aber selten allein.',
    thrombektomie:
      'Ein Katheter wird über die Leistenarterie bis zum Gerinnsel geschoben und zieht es heraus. Standard bei Verschluss von A. carotis interna und Media-Hauptstamm (M1), bis 6 Stunden sicher, bis 24 Stunden bei passender Bildgebung; bei Basilaristhrombose ohne festes Zeitfenster. Oft zusätzlich zur Lyse („Bridging“).',
    rr: 'Ziel bei Hirnblutung: systolisch höchstens 140 mmHg, möglichst innerhalb von 2 Stunden, aber nicht unter 110 mmHg und nicht zu schnell. Mittel z. B. Urapidil (Ebrantil®). Bremst das Wachstum des Hämatoms.',
    gerinnung:
      'Wirkung des Blutverdünners aufheben, je nach Mittel: bei Phenprocoumon (Marcumar®) Vitamin K (Konakion®) und Gerinnungsfaktoren (PPSB, z. B. Beriplex®); bei Dabigatran (Pradaxa®) das Gegenmittel Idarucizumab (Praxbind®); bei Rivaroxaban (Xarelto®) oder Apixaban (Eliquis®) Andexanet alfa (Ondexxya®) oder PPSB nach Klinikstandard.',
    op: 'Operative Entlastung: Bei Kleinhirnblutungen mit Druck auf den Hirnstamm lebensrettend, bei großen lobären Blutungen im Einzelfall. Tiefe Stammganglien- und Ponsblutungen werden meist nicht operiert. Bei Liquoraufstau: externe Ventrikeldrainage.',
    aneurysma: 'Das geplatzte Aneurysma wird so früh wie möglich ausgeschaltet, damit es nicht nachblutet: von innen mit Platinspiralen (Coiling) oder offen mit einem Clip (Clipping).',
    nimodipin: 'Nimodipin (Nimotop®) wird nach einer Subarachnoidalblutung gegen Gefäßkrämpfe (Vasospasmus) gegeben; diese drohen etwa vom 4. bis 14. Tag und können späte Infarkte verursachen.',
  },
  PFLEGE = [
    {
      id: 'monitor',
      name: 'Überwachung',
      text: 'Blutdruck, Puls, Sauerstoffsättigung, Atmung, Bewusstsein und neurologische Ausfälle regelmäßig kontrollieren: Verschlechterungen früh erkennen.',
    },
    {
      id: 'schluck',
      name: 'Schluckscreening',
      text: 'Vor dem ersten Essen und Trinken Schlucken prüfen; bis dahin nichts über den Mund. Verhindert Aspirationspneumonien.',
    },
    {
      id: 'bz',
      name: 'Blutzucker',
      text: 'Zu hoher und zu niedriger Blutzucker schaden dem bedrohten Gewebe; regelmäßig messen und behandeln.',
    },
    {
      id: 'temp',
      name: 'Temperatur',
      text: 'Fieber steigert den Energiebedarf des Gehirns und vergrößert den Infarkt: messen, Ursache suchen, senken.',
    },
    {
      id: 'lage',
      name: 'Lagerung',
      text: 'Lagerung nach ärztlicher Anordnung (bei Hirnblutung und Hirndruck meist Oberkörper 30°). Gelähmte Seite schützen, besonders die Schulter; Dekubitusprophylaxe.',
    },
    {
      id: 'mobil',
      name: 'Frühmobilisation',
      text: 'Behutsam früh mobilisieren, nicht zu intensiv am ersten Tag. Beugt Thrombose, Pneumonie und Kontrakturen vor und fördert die Erholung.',
    },
  ],
  PROPHYLAXE = [
    ['Thrombozytenaggregationshemmer', 'Nach Hirninfarkt ohne Herzursache: ASS (z. B. Aspirin®) oder Clopidogrel (Plavix®); nach leichtem Schlaganfall oder TIA kurzzeitig beide zusammen.'],
    ['Orale Antikoagulation', 'Bei Vorhofflimmern: direkte orale Antikoagulanzien wie Apixaban (Eliquis®), Rivaroxaban (Xarelto®), Edoxaban (Lixiana®) oder Dabigatran (Pradaxa®).'],
    ['Statin', 'Senkt das LDL-Cholesterin und stabilisiert Gefäßablagerungen, z. B. Atorvastatin (Sortis®).'],
    ['Blutdruck', 'Langfristig gut eingestellter Blutdruck ist die wichtigste Vorbeugung, besonders nach Hirnblutung und lakunären Infarkten.'],
    ['Halsschlagader', 'Bei hochgradiger Verengung der A. carotis interna: Operation (Thrombendarteriektomie, TEA) oder Stent.'],
    ['Lebensstil', 'Nicht rauchen, Bewegung, Gewicht, Diabetes gut einstellen, wenig Alkohol.'],
  ],
  gut = (i) => ({ ok: !0, text: i }),
  nein = (i) => ({ ok: !1, text: i }),
  AUFGABEN = [
    {
      id: 'wernicke',
      titel: 'Wernicke-Aphasie',
      auftrag: 'Löse einen Schlaganfall aus, der eine Wernicke-Aphasie hervorruft – möglichst ohne Lähmung.',
      hinter:
        'Das Wernicke-Areal liegt im hinteren Teil der oberen Schläfenwindung, bei den meisten Menschen links. Es entschlüsselt gehörte Sprache. Bei einer Wernicke-Aphasie (sensorische Aphasie) sprechen Betroffene flüssig und viel, aber mit vertauschten oder erfundenen Wörtern; sie verstehen Gesprochenes kaum und bemerken ihre Fehler oft nicht.',
      check(i) {
        return i.typ !== 'isch'
          ? nein('Gesucht ist ein Infarkt: wähle „Verschluss“.')
          : i.hat('Wernicke-Areal', 'L')
            ? i.hat('Broca-Areal', 'L')
              ? nein('Auch das Broca-Areal fällt aus: Das wäre eine globale Aphasie. Verschließe ein Gefäß weiter in der Peripherie.')
              : i.hat('Primär-motorische Rinde', 'L')
                ? gut('Wernicke-Areal getroffen – aber auch die motorische Rinde, also mit Lähmung. Geht es noch gezielter, mit einem kleineren Ast?')
                : gut('Richtig: Der untere Ast der A. cerebri media (oder einer seiner Äste) versorgt den hinteren Schläfenlappen. Broca und motorische Rinde bleiben verschont.')
            : nein(
                i.side === 'R'
                  ? 'Die Sprachzentren liegen meist links. Versuche es in der linken Hirnhälfte.'
                  : 'Das Wernicke-Areal ist nicht betroffen. Welche Arterie versorgt den hinteren Schläfenlappen?',
              );
      },
    },
    {
      id: 'broca',
      titel: 'Broca-Aphasie',
      auftrag: 'Löse einen Schlaganfall aus, der eine Broca-Aphasie hervorruft, ohne das Sprachverständnis zu stören.',
      hinter:
        'Das Broca-Areal liegt in der unteren Stirnwindung links. Es plant die Sprechbewegungen und den Satzbau. Bei einer Broca-Aphasie (motorische Aphasie) sprechen Betroffene stockend, mühsam, im Telegrammstil; sie verstehen aber vieles und leiden unter ihren Fehlern.',
      check(i) {
        return i.typ !== 'isch'
          ? nein('Gesucht ist ein Infarkt: wähle „Verschluss“.')
          : i.hat('Broca-Areal', 'L')
            ? i.hat('Wernicke-Areal', 'L')
              ? nein('Auch das Wernicke-Areal fällt aus: globale Aphasie. Wähle einen Ast, der nur den Stirnlappen versorgt.')
              : gut('Richtig: Der obere Ast der A. cerebri media (oder die A. praefrontalis) versorgt das Broca-Areal.')
            : nein(i.side === 'R' ? 'Die Sprachzentren liegen meist links.' : 'Das Broca-Areal ist nicht betroffen. Es liegt vorn unten im Stirnlappen.');
      },
    },
    {
      id: 'apraxie',
      titel: 'Apraxie',
      auftrag: 'Löse einen Infarkt aus, nach dem die Person Handlungen nicht mehr richtig ausführen kann, obwohl die Hand nicht gelähmt ist.',
      hinter:
        'Bei einer Apraxie sind Kraft und Gefühl erhalten, aber der Plan für eine Handlung fehlt: Die Zahnbürste wird falsch gehalten, das Anziehen gelingt nicht in der richtigen Reihenfolge. Die Handlungsplanung sitzt vor allem im linken Scheitellappen (Gyrus supramarginalis).',
      check(i) {
        return i.typ !== 'isch'
          ? nein('Gesucht ist ein Infarkt: wähle „Verschluss“.')
          : i.hat('Gyrus supramarginalis', 'L')
            ? i.hat('Primär-motorische Rinde', 'L')
              ? gut('Scheitellappen getroffen – aber auch die motorische Rinde, dann ist die Hand zusätzlich gelähmt. Geht es mit einem hinteren Ast allein?')
              : gut(
                  'Richtig: Hintere Äste der linken A. cerebri media (A. parietalis posterior) versorgen den Gyrus supramarginalis. Pflege: Handlungen anbahnen, Schritt für Schritt führen, Gegenstände reichen.',
                )
            : nein(
                i.hat('Gyrus supramarginalis', 'R')
                  ? 'Scheitellappen getroffen, aber rechts. Die Apraxie entsteht meist bei Schäden links.'
                  : 'Der linke Scheitellappen (Gyrus supramarginalis) ist nicht betroffen.',
              );
      },
    },
    {
      id: 'amnesie',
      titel: 'Amnesie',
      auftrag: 'Löse einen Infarkt aus, der das Gedächtnis stört.',
      hinter:
        'Neue Erinnerungen werden im Hippocampus gebildet, der innen im Schläfenlappen liegt. Fällt er aus, kann sich die Person Neues nicht mehr merken (anterograde Amnesie); Altes bleibt oft erhalten. Einseitig ist die Störung meist leicht, beidseitig schwer.',
      check(i) {
        if (i.typ !== 'isch') return nein('Gesucht ist ein Infarkt: wähle „Verschluss“.');
        let e = i.innen('Hippocampus', 'L'),
          t = i.innen('Hippocampus', 'R'),
          n = i.innen('Thalamus', 'L') && i.innen('Thalamus', 'R');
        return !e && !t && !n
          ? nein('Der Hippocampus ist nicht betroffen. Er liegt innen im Schläfenlappen – welche Arterie zieht dort entlang?')
          : gut(
              e && t
                ? 'Richtig, und sogar beidseitig: schwere Gedächtnisstörung. Das entsteht, wenn beide Aa. cerebri posteriores ausfallen, z. B. am Ende der A. basilaris.'
                : n
                  ? 'Richtig: Auch ein beidseitiger Thalamusinfarkt stört das Gedächtnis stark.'
                  : 'Richtig: Die A. cerebri posterior versorgt den Hippocampus. Einseitig ist die Gedächtnisstörung meist leichter (links eher das Sprachgedächtnis). Oft kommt ein Gesichtsfeldausfall dazu.',
            );
      },
    },
    {
      id: 'neglect',
      titel: 'Neglect',
      auftrag: 'Löse einen Infarkt aus, bei dem die Person ihre linke Seite und den linken Raum nicht mehr beachtet.',
      hinter:
        'Beim Neglect wird eine Raum- und Körperhälfte „vergessen“, obwohl Sehen und Fühlen funktionieren können: Essen links bleibt liegen, der linke Arm wird nicht beachtet. Ursache meist ein Schaden des rechten Scheitellappens, der die Aufmerksamkeit für den Raum steuert.',
      check(i) {
        if (i.typ !== 'isch') return nein('Gesucht ist ein Infarkt: wähle „Verschluss“.');
        let e = ['Gyrus supramarginalis', 'Gyrus angularis', 'Lobulus parietalis superior'];
        return e.some((t) => i.hat(t, 'L')) && !e.some((t) => i.hat(t, 'R'))
          ? nein('Scheitellappen getroffen, aber links. Der Neglect entsteht typisch bei Schäden rechts.')
          : e.some((t) => i.hat(t, 'R'))
            ? gut(
                'Richtig: Hintere Äste der rechten A. cerebri media versorgen den Scheitellappen. Pflege: von der betroffenen Seite ansprechen und behutsam die Aufmerksamkeit dorthin lenken, Sturzgefahr beachten.',
              )
            : nein('Der rechte Scheitellappen ist nicht betroffen.');
      },
    },
    {
      id: 'hemianopsie',
      titel: 'Gesichtsfeldausfall',
      auftrag: 'Löse einen Infarkt aus, durch den die Person auf beiden Augen alles in der linken Gesichtsfeldhälfte nicht mehr sieht.',
      hinter:
        'Die Sehbahn kreuzt teilweise: Die linke Hälfte des Gesichtsfelds beider Augen kommt in der rechten Sehrinde an (Hinterhauptlappen, an der Calcarinafurche). Ein Ausfall dort heißt homonyme Hemianopsie nach links.',
      check(i) {
        return i.typ !== 'isch'
          ? nein('Gesucht ist ein Infarkt: wähle „Verschluss“.')
          : i.hat('Primäre Sehrinde', 'L') && !i.hat('Primäre Sehrinde', 'R')
            ? nein('Sehrinde getroffen, aber links: Das ergäbe einen Ausfall nach rechts.')
            : i.hat('Primäre Sehrinde', 'R')
              ? i.hat('Primär-motorische Rinde', 'R')
                ? gut('Sehrinde getroffen, aber zusätzlich motorische Rinde. Gezielter geht es mit der A. cerebri posterior.')
                : gut(
                    'Richtig: Die A. cerebri posterior (A. calcarina) versorgt die Sehrinde. Pflege: Essen, Klingel und Ansprache von der gesunden Seite, Raum so gestalten, dass Stürze vermieden werden.',
                  )
              : nein('Die Sehrinde im rechten Hinterhauptlappen ist nicht betroffen.');
      },
    },
    {
      id: 'bewusstsein',
      titel: 'Bewusstseinsstörung',
      auftrag: 'Löse einen Infarkt aus, der zu einer schweren Bewusstseinsstörung führt.',
      hinter:
        'Wach bleiben wir durch ein aktivierendes Netz von Nervenzellen im Hirnstamm (Formatio reticularis), das über beide Thalami die ganze Großhirnrinde anregt. Ein einseitiger kleiner Rindeninfarkt stört das Bewusstsein deshalb nicht – wohl aber ein Ausfall des Hirnstamms oder beider Thalami.',
      check(i) {
        let e = (t) => i.hat(t, 'L') && i.hat(t, 'R');
        return i.typ === 'blut'
          ? i.blut === 'pons'
            ? gut('Richtig: Eine Ponsblutung trifft das aktivierende System im Hirnstamm – Koma droht.')
            : nein('Diese Blutung liegt nicht im Hirnstamm. Gesucht ist ein Ausfall des Hirnstamms oder beider Thalami.')
          : e('Brücke (Pons)') || e('Mittelhirn') || (i.innen('Thalamus', 'L') && i.innen('Thalamus', 'R'))
            ? gut('Richtig: Der Hirnstamm (bzw. beide Thalami) fällt aus. Das entsteht bei einer Basilaristhrombose – Notfall, Thrombektomie anstreben.')
            : nein('Hirnstamm oder beide Thalami sind nicht betroffen. Welches Gefäß versorgt den Hirnstamm von vorn?');
      },
    },
    {
      id: 'bein',
      titel: 'Beinbetonte Lähmung',
      auftrag: 'Löse einen Infarkt aus, der vor allem das rechte Bein lähmt.',
      hinter:
        'In der motorischen Rinde ist der Körper „auf dem Kopf“ abgebildet (Homunculus): Gesicht und Hand außen seitlich, das Bein oben an der Mantelkante und auf der Innenfläche (Lobulus paracentralis). Die Bahnen kreuzen zur Gegenseite.',
      check(i) {
        return i.typ !== 'isch'
          ? nein('Gesucht ist ein Infarkt: wähle „Verschluss“.')
          : i.hat('Lobulus paracentralis', 'R')
            ? nein('Richtige Region, falsche Seite: Die Bahnen kreuzen. Für das rechte Bein brauchst du die linke Hirnhälfte.')
            : i.hat('Lobulus paracentralis', 'L')
              ? i.gebiet('MCA', 'L')
                ? gut('Bein betroffen – aber auch das Mediagebiet: Dann wären Arm und Gesicht stärker gelähmt. Geht es mit der A. cerebri anterior allein?')
                : gut('Richtig: Die A. cerebri anterior versorgt die Innenfläche mit dem Beinareal. Typisch sind zusätzlich Blasenstörung und Antriebsmangel.')
              : nein('Der Beinbereich der motorischen Rinde (Innenfläche, oben) ist nicht betroffen. Welche Arterie läuft dort entlang?');
      },
    },
    {
      id: 'media',
      titel: 'Media-Infarkt',
      auftrag: 'Löse den größtmöglichen Infarkt der A. cerebri media aus – mit Rinde und Stammganglien.',
      hinter:
        'Je weiter am Anfang ein Gefäß verschlossen wird, desto größer das abhängige Gebiet. Die Aa. lenticulostriatae gehen ganz am Anfang des Media-Hauptstamms ab. Tipp: Den Anfang der A. cerebri media sieht man am besten von unten.',
      check(i) {
        return i.typ !== 'isch'
          ? nein('Gesucht ist ein Infarkt: wähle „Verschluss“.')
          : i.gebiet('MCA', i.side)
            ? i.gebiet('LSA', i.side)
              ? gut('Richtig: Verschluss am Anfang des Media-Hauptstamms (M1). Behandlung: Thrombektomie; bei großer Schwellung droht ein maligner Mediainfarkt (Entlastungs-Kraniektomie).')
              : nein('Die Stammganglien bleiben verschont: Der Verschluss liegt hinter den Abgängen der Aa. lenticulostriatae. Weiter zum Anfang des Hauptstamms!')
            : nein('Das Mediagebiet ist nicht betroffen.');
      },
    },
    {
      id: 'basilaris',
      titel: 'Basilaristhrombose',
      auftrag: 'Löse eine Basilaristhrombose aus.',
      hinter:
        'Die A. basilaris entsteht aus beiden Aa. vertebrales und versorgt Hirnstamm, Kleinhirn und über die Aa. cerebri posteriores den Hinterhauptlappen. Hirnstamm heißt: Bewusstsein, Atmung, Augenbewegungen und alle langen Bahnen.',
      check(i) {
        return i.typ !== 'isch'
          ? nein('Gesucht ist ein Infarkt: wähle „Verschluss“.')
          : i.art.terr !== 'BA'
            ? nein('Verschließe die A. basilaris selbst (an der Vorderseite des Hirnstamms).')
            : gut('Richtig. Die Lage des Verschlusses entscheidet: Je tiefer, desto mehr Hirnstamm fällt aus. Notfall: Thrombektomie anstreben, ohne festes Zeitfenster.');
      },
    },
    {
      id: 'medulla',
      titel: 'Infarkt im verlängerten Mark',
      auftrag: 'Löse einen Infarkt im seitlichen verlängerten Mark (Medulla oblongata) links aus.',
      hinter:
        'Im seitlichen verlängerten Mark liegen auf engem Raum Kerne für Schlucken, Gesichtsgefühl und Gleichgewicht sowie Schmerzbahnen und Kleinhirnbahnen. Ein Infarkt dort führt zu Schluckstörung, Schwindel, Gangunsicherheit und gekreuzten Gefühlsstörungen.',
      check(i) {
        return i.typ !== 'isch'
          ? nein('Gesucht ist ein Infarkt: wähle „Verschluss“.')
          : !i.hat('Verlängertes Mark (Medulla oblongata)', 'L') || !(i.gebiet('PICA', 'L') || i.gebiet('VA', 'L'))
            ? nein('Das seitliche verlängerte Mark links ist nicht betroffen. Es wird von der A. inferior posterior cerebelli versorgt.')
            : gut('Richtig: Die A. inferior posterior cerebelli (PICA) versorgt den seitlichen Hirnstamm unten. Pflege: Aspirationsgefahr, Schluckscreening, Schwindel und Sturzgefahr.');
      },
    },
    {
      id: 'grosshirnblutung',
      titel: 'Großhirnblutung',
      auftrag: 'Löse eine Massenblutung im Großhirn aus.',
      hinter:
        'Eine Massenblutung (intrazerebrale Blutung) liegt im Hirngewebe. Am häufigsten reißt bei langjährigem Bluthochdruck eine kleine tiefe Arterie (Stammganglien, Thalamus); bei älteren Menschen bluten auch Gefäße unter der Rinde der Hirnlappen (lobäre Blutung).',
      check(i) {
        return i.typ !== 'blut'
          ? nein('Gesucht ist eine Blutung: wähle „Blutung“.')
          : i.blut === 'sab'
            ? nein('Das ist eine Subarachnoidalblutung an der Hirnbasis, nicht im Hirngewebe.')
            : i.blut === 'kleinhirn' || i.blut === 'pons'
              ? nein('Eine Massenblutung – aber im Kleinhirn bzw. Hirnstamm, nicht im Großhirn.')
              : i.blut === 'lobaer'
                ? gut('Richtig: lobäre Blutung im Hirnlappen. Die typische Hochdruckblutung liegt dagegen tief in den Stammganglien – findest du sie auch?')
                : gut('Richtig: tiefe Hochdruckblutung (' + (i.blut === 'thalamus' ? 'Thalamus' : 'Putamen') + '). Probiere die Therapie: Blutdruck senken und das Wachstum des Hämatoms beobachten.');
      },
    },
    {
      id: 'kleinhirn',
      titel: 'Kleinhirnblutung',
      auftrag: 'Löse eine Kleinhirnblutung aus und finde die Therapie, die hier Leben retten kann.',
      hinter: 'Das Kleinhirn liegt in der engen hinteren Schädelgrube direkt hinter Hirnstamm und 4. Ventrikel. Schon eine mittelgroße Blutung kann beide zusammendrücken.',
      check(i) {
        return i.typ !== 'blut'
          ? nein('Gesucht ist eine Blutung: wähle „Blutung“.')
          : i.blut !== 'kleinhirn'
            ? nein('Die Blutung liegt nicht im Kleinhirn. Nimm einen Ast der Kleinhirnarterien an der Kleinhirnoberfläche.')
            : gut('Richtig. Bei Druck auf den Hirnstamm ist die operative Entlastung lebensrettend (Therapie → Operation).');
      },
    },
    {
      id: 'sab',
      titel: 'Subarachnoidalblutung',
      auftrag: 'Löse eine Subarachnoidalblutung aus.',
      hinter:
        'Aneurysmen sind Aussackungen an Gefäßgabeln des Circulus arteriosus Willisii an der Hirnbasis. Platzen sie, läuft Blut in den Liquorraum zwischen Spinnwebenhaut (Arachnoidea) und Hirnoberfläche.',
      check(i) {
        return i.typ !== 'blut'
          ? nein('Gesucht ist eine Blutung: wähle „Blutung“.')
          : i.blut !== 'sab'
            ? nein('Das ist eine Blutung ins Hirngewebe. Aneurysmen sitzen an den großen Gefäßen der Hirnbasis.')
            : gut('Richtig: Aneurysmablutung an der Hirnbasis. Am häufigsten an der A. communicans anterior. Wichtig: Aneurysma ausschalten und Nimodipin gegen Gefäßkrämpfe.');
      },
    },
  ],
  SYMPTOME = [
    {
      id: 'wernicke',
      titel: 'Wernicke-Aphasie',
      gefaess: 'A. cerebri media M2 inferior',
      seite: 'L',
      anteil: 0.1,
      ansicht: 'links',
      was: 'Flüssiges, oft überschießendes Sprechen mit vertauschten oder erfundenen Wörtern; das Verstehen von Sprache ist schwer gestört. Betroffene merken ihre Fehler oft nicht.',
      wo: 'Wernicke-Areal: hinterer Teil der oberen Schläfenwindung, links.',
      warum:
        'Der untere Ast der linken A. cerebri media versorgt Schläfenlappen und hinteren Scheitellappen. Stirnlappen mit Broca-Areal und motorische Rinde bleiben durchblutet: keine Lähmung, Sprechen flüssig.',
    },
    {
      id: 'broca',
      titel: 'Broca-Aphasie',
      gefaess: 'A. praefrontalis',
      seite: 'L',
      anteil: 0.3,
      ansicht: 'links',
      was: 'Stockendes, mühsames Sprechen im Telegrammstil mit Wortfindungsstörung; das Sprachverständnis ist weitgehend erhalten. Betroffene leiden unter ihren Fehlern.',
      wo: 'Broca-Areal: untere Stirnwindung, links, vor der motorischen Rinde für Gesicht und Zunge.',
      warum: 'Ein vorderer Ast aus dem oberen Mediaast versorgt die untere Stirnwindung. Oft ist bei größeren Infarkten zusätzlich die Hand oder das Gesicht rechts gelähmt.',
    },
    {
      id: 'apraxie',
      titel: 'Apraxie',
      gefaess: 'A. parietalis posterior',
      seite: 'L',
      anteil: 0.3,
      ansicht: 'links',
      was: 'Handlungen gelingen nicht, obwohl Kraft und Gefühl erhalten sind: Gegenstände werden falsch benutzt, Abläufe wie Anziehen oder Zähneputzen geraten durcheinander.',
      wo: 'Linker Scheitellappen, vor allem Gyrus supramarginalis; dort werden Bewegungsabläufe geplant.',
      warum: 'Ein hinterer Ast der linken A. cerebri media versorgt den unteren Scheitellappen. Die motorische Rinde davor bleibt durchblutet: keine Lähmung.',
    },
    {
      id: 'amnesie',
      titel: 'Amnesie',
      gefaess: 'A. cerebri posterior P2',
      seite: 'L',
      anteil: 0.6,
      ansicht: 'innen-links',
      was: 'Neue Inhalte können nicht mehr gespeichert werden (Merkfähigkeit), ältere Erinnerungen bleiben oft erhalten. Einseitig meist leicht, beidseitig schwer.',
      wo: 'Hippocampus: innen im Schläfenlappen, am Boden des Unterhorns des Seitenventrikels. Sichtbar mit „Innere Strukturen“ oder im Schnitt.',
      warum: 'Die A. cerebri posterior zieht um den Hirnstamm nach hinten und versorgt Hippocampus, Innenfläche des Schläfenlappens und Sehrinde. Darum kommt oft ein Gesichtsfeldausfall dazu.',
    },
    {
      id: 'neglect',
      titel: 'Neglect',
      gefaess: 'A. parietalis posterior',
      seite: 'R',
      anteil: 0.3,
      ansicht: 'rechts',
      was: 'Die linke Körper- und Raumhälfte wird nicht beachtet: Essen auf der linken Tellerhälfte bleibt liegen, links wird angestoßen, der linke Arm „gehört nicht dazu“. Betroffene bemerken das selbst nicht.',
      wo: 'Rechter Scheitellappen (unterer Scheitellappen mit Gyrus supramarginalis und angularis), der die Aufmerksamkeit für den Raum steuert.',
      warum: 'Hintere Äste der rechten A. cerebri media versorgen den Scheitellappen.',
    },
    {
      id: 'gesichtsfeld',
      titel: 'Gesichtsfeldausfall',
      gefaess: 'A. calcarina',
      seite: 'R',
      anteil: 0.5,
      ansicht: 'innen-rechts',
      was: 'Homonyme Hemianopsie nach links: Auf beiden Augen fehlt die linke Hälfte des Gesichtsfelds. Betroffene stoßen links an und übersehen Dinge.',
      wo: 'Primäre Sehrinde: Innenfläche des rechten Hinterhauptlappens, ober- und unterhalb der Calcarinafurche.',
      warum: 'Die A. calcarina (Ast der A. cerebri posterior) läuft in der Calcarinafurche. Die Sehbahn kreuzt teilweise: Die rechte Sehrinde sieht die linke Hälfte der Welt.',
    },
    {
      id: 'bewusstsein',
      titel: 'Bewusstseinsstörung',
      gefaess: 'A. basilaris',
      seite: 'M',
      anteil: 0.55,
      ansicht: 'unten',
      kollat: 'schwach',
      was: 'Von Schläfrigkeit (Somnolenz) über Sopor bis zum Koma. Bei der Basilaristhrombose oft mit Lähmung aller Gliedmaßen, Doppelbildern und Schluckstörung; Lebensgefahr.',
      wo: 'Aktivierendes System im Hirnstamm (Formatio reticularis in Brücke und Mittelhirn) und beide Thalami.',
      warum:
        'Die A. basilaris versorgt den Hirnstamm von vorn mit vielen kleinen Ästen. Für diese Vorführung sind die Umgehungskreisläufe auf „schwach“ gestellt, daher fallen auch beide Aa. cerebri posteriores mit den Thalami aus.',
    },
  ];
/* Reiter mit den Texten des Ausgangsmodells */
var REITER = `<div class="gpane" id="tabAnsicht" hidden>
  <div class="blk"><h4>Farbdarstellung</h4><p class="s">Wählt, wonach die Oberfläche eingefärbt wird.</p>
    <div class="seg" id="farbe">
      <button data-v="natur" aria-pressed="true">Natur</button><button data-v="lappen" aria-pressed="false">Lappen</button>
      <button data-v="areale" aria-pressed="false">Rindenfelder</button><button data-v="versorgung" aria-pressed="false">Versorgung</button>
    </div>
    <div id="legende" style="margin-top:8px"></div>
  </div>
  <div class="blk"><h4>Zerlegen</h4><p class="s">Verschiebt die Teile des Modells auseinander. Ein Teil antippen schickt es an seinen Platz zurück.</p>
    <div class="rng"><input type="range" id="expl" min="0" max="100" value="0" aria-label="Zerlegen"><output id="explWert"></output></div>
    <div class="seg" style="margin-top:6px"><button id="auseinander">Auseinander</button><button id="zusammen">Zusammensetzen</button></div>
  </div>
  <div class="blk"><h4>Durchsicht</h4><p class="s">Stellt ein, wie deckend die Hirnoberfläche ist.</p>
    <div class="rng"><input type="range" id="durch" min="15" max="100" value="100" aria-label="Durchsicht"><output id="durchWert"></output></div>
  </div>
  <div class="blk"><h4>Schnitt</h4><p class="s">Legt eine Schnittebene durch das Modell und verschiebt sie.</p>
    <div class="seg" id="schnitt">
      <button data-v="aus" aria-pressed="true">Aus</button><button data-v="horizontal" aria-pressed="false">Von oben</button>
      <button data-v="frontal" aria-pressed="false">Von vorn</button><button data-v="sagittal" aria-pressed="false">Von der Seite</button>
    </div>
    <div class="rng" id="schnittRegler" hidden style="margin-top:6px"><input type="range" id="schnittPos" min="0" max="100" value="45" aria-label="Lage der Schnittebene"><output id="schnittWert"></output></div>
  </div>
  <div class="blk"><h4>Hirnhälften</h4><p class="s">Blendet eine Hälfte aus, um die Innenfläche zu sehen.</p>
    <div class="seg"><button id="links" aria-pressed="true">Linke Hälfte</button><button id="rechts" aria-pressed="true">Rechte Hälfte</button></div>
  </div>
  <div class="blk"><button id="reset" style="width:100%">Ansicht zurücksetzen</button></div>
</div>
<div class="gpane" id="tabSA" hidden>
  <div class="blk"><h4>Krankheitsbild</h4><p class="s">Wählt das Krankheitsbild, das im Modell gezeigt wird.</p>
    <div class="seg" id="krankheit"><button data-v="schlaganfall" aria-pressed="true">Schlaganfall</button><button data-v="parkinson" aria-pressed="false">Parkinson</button></div>
  </div>
  <div id="saBlock">
  <div class="task" id="aufgabeAktiv" hidden><p id="aufgBanner"></p><button id="pruefen2">Prüfen</button><p class="erg" id="aufgErg2" hidden></p></div>
  <div class="blk"><h4>1. Ereignis wählen</h4><p class="s">Wählt, was im Gefäß passiert. Danach eine Arterie im Modell antippen.</p>
    <div class="seg"><button id="wVerschluss" aria-pressed="false">Verschluss (Infarkt)</button><button id="wBlutung" aria-pressed="false">Blutung</button></div>
    <p class="s" id="saHinweis" style="margin-top:6px" aria-live="polite"></p>
  </div>
  <div class="blk"><h4>Ausgangslage</h4><p class="s">Legt fest, wie gut die Umgehungskreisläufe (Kollateralen, Circulus arteriosus Willisii) ausgebildet sind.</p>
    <div class="seg" id="kollat"><button data-v="gut" aria-pressed="true">Kollateralen gut</button><button data-v="schwach" aria-pressed="false">Kollateralen schwach</button></div>
    <p class="s" style="margin-top:8px">Legt fest, ob die Person gerinnungshemmende Mittel (Blutverdünner) einnimmt.</p>
    <div class="seg"><button id="antikoag" aria-pressed="false">Nimmt Blutverdünner</button></div>
  </div>
  <div class="blk"><h4>2. Zeitraffer</h4><p class="s">Lässt die Zeit seit Symptombeginn schneller ablaufen.</p>
    <div class="clock" id="uhr">0 min</div>
    <div class="seg"><button id="startStop" aria-pressed="false">Start</button></div>
    <div class="seg" id="tempo" style="margin-top:6px"><button data-v="1" aria-pressed="true">1 s = 1 min</button><button data-v="10" aria-pressed="false">1 s = 10 min</button><button data-v="60" aria-pressed="false">1 s = 1 h</button></div>
  </div>
  <div class="blk"><h4>Legende</h4>
    <div class="leg"><span class="sw" style="background:#7a2fd0"></span><span>Bedroht (Penumbra): minderdurchblutet, noch zu retten</span></div>
    <div class="leg"><span class="sw" style="background:repeating-linear-gradient(90deg,#e0201d 0 6px,transparent 6px 10px);height:4px;margin-top:8px"></span><span>Rote gestrichelte Linie: Grenze des ausfallenden Gebiets</span></div>
    <div class="leg"><span class="sw" style="background:#1d1919"></span><span>Abgestorben (Infarktkern)</span></div>
    <div class="leg"><span class="sw" style="background:#4cb86b"></span><span>Gerettet: rechtzeitig wieder durchblutet</span></div>
    <div class="leg"><span class="sw" style="background:#8e0f12"></span><span>Blut (Hämatom oder Subarachnoidalblutung)</span></div>
    <div class="leg"><span class="sw" style="background:#555;border-radius:50%"></span><span>Gerinnsel; schwarze Gefäße: kein Blutfluss</span></div>
    <div class="leg"><span class="sw" style="background:#f2d21e"></span><span>Lyse: Medikament auf dem Weg zum Gerinnsel</span></div>
    <div class="leg"><span class="sw" style="background:#cfd8de"></span><span>Katheter der Thrombektomie</span></div>
  </div>
  <div class="blk"><button id="saNeu" style="width:100%">Neu beginnen</button></div>
  </div>
  <div id="pkBlock" hidden>
  <div class="blk"><h4>Parkinson im Gehirn</h4><p>Die Substantia nigra („schwarze Substanz“) im Mittelhirn stellt Dopamin her. Über lange Fortsätze gelangt es ins Striatum (Putamen und Nucleus caudatus). Das Striatum braucht Dopamin, um Bewegungen auszuwählen und zu dosieren.</p></div>
  <div class="blk"><div class="pkz"><b>Substantia nigra</b><span id="pkNigra"></span></div><p class="s">Stellt ein, wie viele Nervenzellen noch da sind.</p>
    <div class="rng"><input type="range" id="pkRegler" min="0" max="100" step="5" value="100" aria-label="Substantia nigra"></div>
    <div class="seg"><button id="pkVerlauf" aria-pressed="false">Verlauf abspielen</button></div>
    <div class="pkz"><b>Dopamin im Striatum</b><span id="pkDopamin"></span></div>
    <p id="pkText" aria-live="polite"></p>
  </div>
  <div class="blk"><h4>Legende</h4>
    <div class="leg"><span class="sw" style="background:linear-gradient(90deg,#3b2118,#d9cdc1);outline:1px solid #e8dccb"></span><span>Substantia nigra: je blasser, desto weniger Nervenzellen</span></div>
    <div class="leg"><span class="sw" style="background:linear-gradient(90deg,#ffd45e 50%,#7f8b91 50%);height:4px;margin-top:8px"></span><span>Weg zum Striatum (nigrostriatale Bahn); grau: untergegangen</span></div>
    <div class="leg"><span class="sw" style="background:#f0801a;border-radius:50%"></span><span>Dopamin auf dem Weg ins Striatum</span></div>
    <p class="s">Vereinfacht: Das Modell zeigt beide Seiten gleich. Meist beginnt Parkinson auf einer Körperseite.</p>
  </div>
  <div class="blk"><button id="pkOeffnen" style="width:100%">Parkinson-Ansicht öffnen</button><p class="s" style="margin-top:6px">Eigene Ansicht mit Gehirn, Nervenzellen und Mensch, dazu Arten, Medikamente, Symptome und Üben.</p></div>
  </div>
</div>
<div class="gpane" id="tabSym" hidden>
  <p class="s">Ein Symptom antippen: Das Programm setzt den passenden Gefäßverschluss, dreht das Modell in die richtige Ansicht und lässt den Zeitraffer bis 3 Stunden laufen. Die rote gestrichelte Linie umrandet das Gebiet, das ausfällt.</p>
  <div class="liste" id="symListe"></div>
  <div class="kasten" id="symKarte" hidden style="margin-top:12px">
    <b id="symTitel"></b>
    <h4 class="k">Was zeigt sich?</h4><p id="symWas"></p>
    <h4 class="k">Wo liegt das Areal?</h4><p id="symWo"></p>
    <h4 class="k">Welches Gefäß – und warum?</h4><p id="symGef"></p>
    <p class="s">Danach im Reiter „Therapie“ ausprobieren: Bildgebung, dann Lyse oder Thrombektomie.</p>
  </div>
</div>
<div class="gpane th" id="tabTh" hidden>
  <p class="s">Jeder Knopf führt eine Maßnahme zur aktuellen Uhrzeit des Zeitraffers aus. Das Ergebnis steht im Verlauf des Befunds.</p>
  <div id="thErkl" aria-live="polite"></div>
  <h4>Notfall-Diagnostik</h4>
  <div class="seg"><button id="thCT">Bildgebung (CT mit Gefäßdarstellung)</button></div>
  <h4>Hirninfarkt</h4>
  <div class="seg"><button id="thLyse">Lyse</button><button id="thTE">Thrombektomie</button></div>
  <h4>Hirnblutung</h4>
  <div class="seg"><button id="thRR">Blutdruck senken</button><button id="thGer">Gerinnung normalisieren</button><button id="thOP">Operation / Entlastung</button></div>
  <h4>Subarachnoidalblutung</h4>
  <div class="seg"><button id="thCoil">Aneurysma ausschalten</button><button id="thNimo">Nimodipin</button></div>
  <h4>Stroke Unit und Pflege</h4>
  <p class="s">Schaltet pflegerische Maßnahmen ein. Sie schützen das bedrohte Gewebe vor zusätzlichem Schaden.</p>
  <div class="seg" id="pflege"></div>
  <p class="s" id="pflegeText" style="margin-top:6px"></p>
  <h4>Sekundärprophylaxe (nach der Akutphase)</h4>
  <div id="prophylaxe" class="s"></div>
</div>
<div class="gpane" id="tabAufg" hidden>
  <p class="s">Aufgabe wählen, im Reiter „Krankheiten“ das passende Ereignis auslösen, dann „Prüfen“.</p>
  <div class="liste" id="aufgListe"></div>
  <div class="kasten" id="aufgKarte" hidden style="margin-top:12px">
    <b id="aufgTitel"></b>
    <p id="aufgAuftrag" style="font-weight:600"></p>
    <p id="aufgHinter"></p>
    <button id="pruefen" style="margin-top:6px">Prüfen</button>
    <p class="erg" id="aufgErg" hidden></p>
  </div>
</div>
<div class="gpane" id="tabHilfe" hidden>
  <p><b>Drehen:</b> mit einem Finger wischen. <b>Zoomen:</b> zwei Finger auseinander oder zusammen. <b>Verschieben:</b> zwei Finger gemeinsam bewegen, mit der Maus die rechte Taste gedrückt halten.</p>
  <p><b>Infos:</b> auf eine Stelle tippen. Die Karte zeigt Name, Aufgabe, Ausfälle bei Schädigung und die versorgende Arterie.</p>
  <p><b>Puzzle:</b> „Auseinander“ wählen und die Teile nacheinander antippen, bis das Gehirn wieder vollständig ist.</p>
  <p><b>Schnitt:</b> Die Schnittfläche zeigt graue Substanz (Rinde, Kerne), weiße Substanz (Mark) und die Kerne in Lehrfarben: Thalamus grün, Putamen orange, Pallidum hellorange, Nucleus caudatus violett, Capsula interna gelb, Hippocampus rosa.</p>
  <p><b>Schlaganfall:</b> Im Reiter „Krankheiten“ Verschluss oder Blutung wählen und eine Arterie antippen. Mit „Start“ läuft der Zeitraffer: Violett ist das bedrohte Gewebe (Penumbra), schwarz das abgestorbene. Je weiter am Anfang eines Gefäßes der Verschluss sitzt, desto größer das Gebiet. Der Befund zeigt die Ausfälle und den Verlauf. Für Gefäße an der Innenfläche die andere Hirnhälfte ausblenden, für die Gefäße der Hirnbasis das Modell von unten ansehen.</p>
  <p><b>Zeit ist Hirn:</b> Die Zeiten im Zeitraffer sind vereinfachte Richtwerte. Beim echten Menschen hängt das Absterben stark von den Umgehungskreisläufen ab.</p>
  <p><b>Parkinson:</b> Im Reiter „Krankheiten“ Parkinson wählen. Mit dem Regler „Substantia nigra“ oder mit „Verlauf abspielen“ gehen Nervenzellen unter: Die Substantia nigra wird blasser, der Weg zum Striatum erlischt nach und nach.</p>
  <p class="muted">Lernmodell für die Pflegeausbildung, kein Medizinprodukt. Gefäßverläufe und Versorgungsgebiete sind vereinfacht; bei echten Menschen gibt es viele Varianten.</p>
</div>`;

/* =====================================================================
   2. Lage, Startansicht, Bedienelemente
   ===================================================================== */
var PI = Math.PI;
var FORM = Kern.Formen.gehirn, SK = FORM.SKALA;            /* Modelldaten in mm; SK = cm je mm (siehe gehirn-form.js) */
/* Startansicht wie im Ausgangsmodell: von rechts, ein wenig von hinten. Blickpunkt relativ zur Mitte des Gehirns (FORM.MITTE) */
var ZIEL = [0, -7 * SK, -4 * SK], VON_RECHTS = 1 / 2.4 * PI - PI, SEITLICH = PI / 2.2;
var EXT = [16.2, 14.6];                                    /* Breite und Hoehe (cm), die im freien Bereich ganz sichtbar sein sollen */
var KAMERA_FOV = 38;                                       /* wie die Kamera des Rahmens */
var RAIL_W = 290, BEFUND_W = 330;                          /* wie in gehirn.css */
function bereichFuer(w, h, toolsOben, toolsUnten, befund) {
  if (w <= 1000) return { x0: 0, x1: w, y0: 78, y1: Math.max(260, (toolsOben > 100 ? toolsOben : h * 0.6) - 6), labW: 110, fit: 44 };
  return { x0: 22 + RAIL_W + 8, x1: w - 22 - (befund ? BEFUND_W : 0), y0: Math.max(76, Math.ceil(toolsUnten) + 6), y1: h - 30, labW: befund ? 118 : 138, fit: befund ? 82 : 90 };
}
function abstandFuer(ext, r, fov, h) {
  var th = Math.tan(fov * PI / 360), px = Math.min((r.y1 - r.y0) / ext[1], (r.x1 - r.x0 - 2 * r.fit) / ext[0]);
  return h / (2 * th * Math.max(px, 0.5));
}
/* Werkzeugleiste vor dem Aufbau (noch nicht im DOM): Schaetzung ihrer Raender nach gemessener Hoehe (kommen Zeilen dazu, ist sie neu zu messen) */
var WERKZEUG_H = { desktop: 115, handy: 97 };
function werkzeugRand(w, h) {
  if (w <= 1000) { var u = h - 6 - Math.floor(0.34 * h * 64) / 64; return { oben: u - WERKZEUG_H.handy, unten: u }; }
  return { oben: 18, unten: 18 + WERKZEUG_H.desktop };
}
var organ = { renderer: {}, aufbauen: aufbauen };
var neMerker = null;   /* Stand des Gehirns vor der Fahrt zum Neuron (reine Daten, ueberdauert den Abbau; Abschnitt 13b) */
/* Startansicht bei Fenstergroesse w x h: Kamera (Blickpunkt relativ zur Mitte des Gehirns) und View-Offset (Pixel); auch fuer die Fahrt aus dem Koerper */
organ.start = function (w, h) {
  var t = werkzeugRand(w, h), r = bereichFuer(w, h, t.oben, t.unten, false);
  return { theta: VON_RECHTS, phi: SEITLICH, dist: abstandFuer(EXT, r, KAMERA_FOV, h), target: ZIEL.slice(), versatz: [w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2] };
};

/* =====================================================================
   3. Shader: Zustand des Gewebes (Infarkt, Blutung) auf Oberflaeche und Schnittflaeche
   ===================================================================== */
var GLSL_ZUSTAND = `precision highp sampler2D; uniform sampler2D uBr; uniform float uSimT; uniform float uColF; uniform float uCareF; uniform vec4 uBleed; uniform vec4 uSab;
vec3 ischState(float terr, float dq){   /* x = bedroht, y = abgestorben, z = gerettet; dq = Abstand zum versorgten Gebiet (1/4 mm) */
  vec4 b = texelFetch(uBr, ivec2(int(terr+0.5),0), 0);
  if(b.r < 0.0 || uSimT < b.r) return vec3(0.0);
  float dm = dq*0.25; float tD;
  if(b.b > 0.5) tD = 60.0 - 45.0*clamp(dm/4.0, 0.0, 1.0);
  else if(dm < 2.0 && uColF > 1.0) tD = 1e7;
  else tD = 15.0 + 345.0*exp(-dm/9.0)*uColF*uCareF;
  float dur = min(uSimT, b.g) - b.r;
  if(dur >= tD) return vec3(0.0, 1.0, 0.0);
  if(uSimT >= b.g) return vec3(0.0, 0.0, 1.0);
  return vec3(clamp(0.35 + 0.65*dur/min(tD, 360.0), 0.0, 1.0), 0.0, 0.0);
}
float bloodAt(vec3 p){
  float b = 0.0;
  if(uBleed.w > 0.0) b = 1.0 - smoothstep(uBleed.w, uBleed.w + 2.0, distance(p, uBleed.xyz));
  if(uSab.w > 0.0){ float d = distance(p, uSab.xyz);
    b = max(b, 0.85*(1.0 - smoothstep(uSab.w*0.6, uSab.w, d))*(1.0 - smoothstep(uSab.z + 6.0, uSab.z + 32.0, p.z))); }
  return b;
}
`;
function glslFarbe(c, st, bl) {
  return `
if(${st}.x > 0.0) ${c} = mix(${c}, vec3(0.42, 0.10, 0.78), 0.5 + 0.42*${st}.x);
${c} = mix(${c}, vec3(0.20, 0.70, 0.35), 0.6*${st}.z);
${c} = mix(${c}, vec3(0.025, 0.02, 0.02), 0.97*${st}.y);
${c} = mix(${c}, vec3(0.42, 0.015, 0.02), ${bl});`;
}
var GLSL_GRENZE = `
{ float ew_ = fwidth(vIs); float ed_ = ew_ > 0.0001 ? 1.0 - smoothstep(ew_*0.7, ew_*1.8, abs(vIs - 0.5)) : 0.0;
  float ln_ = ed_ * step(0.45, fract(dot(vPos, vec3(0.105, 0.09, 0.098))));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.03, 0.03), ln_);
  diffuseColor.a = max(diffuseColor.a, max(0.72*vIs, ln_)); }`;
var GLSL_SCHNITT_V = 'out vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
/* Schnittflaeche: die Rueckseiten zeigen die Ebene, Farbe aus dem Gewebe-Volumen (uVol), Versorgungsgebiet (uTer) und Abstand (uDist) */
var GLSL_SCHNITT_F = `precision highp float; precision highp int; precision highp usampler3D;
uniform usampler3D uVol; uniform vec3 uPal[18]; uniform vec3 uOrigin; uniform float uVS; uniform vec3 uShape;
uniform vec3 uPlane; uniform float uPlaneC; uniform vec3 uOffset; uniform mat4 uWorldInv;
uniform usampler3D uTer; uniform usampler3D uDist;
` + GLSL_ZUSTAND + `
in vec3 vW; out vec4 oCol;
vec3 pal(ivec3 c){ c=clamp(c,ivec3(0),ivec3(uShape)-1); uint l=texelFetch(uVol,c,0).r; return uPal[int(min(l,17u))]; }
void main(){
  if(dot(uPlane,vW)+uPlaneC < -0.0043) discard;
  vec3 rd = normalize(vW-cameraPosition); float den = dot(uPlane,rd); if(abs(den)<1e-5) discard;
  float t = (-uPlaneC-dot(uPlane,cameraPosition))/den; vec3 p = cameraPosition+t*rd;
  vec3 loc = (uWorldInv*vec4(p,1.0)).xyz - uOffset; vec3 g=(loc-uOrigin)/uVS; ivec3 i0=ivec3(floor(g)); vec3 f=fract(g);
  vec3 c = mix(mix(mix(pal(i0),pal(i0+ivec3(1,0,0)),f.x),mix(pal(i0+ivec3(0,1,0)),pal(i0+ivec3(1,1,0)),f.x),f.y),
               mix(mix(pal(i0+ivec3(0,0,1)),pal(i0+ivec3(1,0,1)),f.x),mix(pal(i0+ivec3(0,1,1)),pal(i0+ivec3(1,1,1)),f.x),f.y),f.z);
  if(t<0.0) discard;
  ivec3 ni = clamp(ivec3(floor(g+0.5)), ivec3(0), ivec3(uShape)-1);
  uint tt = texelFetch(uTer, ni, 0).r;
  float isv = 0.0;
  if(tt < 255u){ vec3 gc = g*0.5; ivec3 c0 = ivec3(floor(gc)); vec3 fc = fract(gc); ivec3 cm = ivec3(uShape*0.5+0.5)-1;
    #define DS(o) float(texelFetch(uDist, clamp(c0+o, ivec3(0), cm), 0).r)
    float dqi = mix(mix(mix(DS(ivec3(0,0,0)),DS(ivec3(1,0,0)),fc.x),mix(DS(ivec3(0,1,0)),DS(ivec3(1,1,0)),fc.x),fc.y),
                    mix(mix(DS(ivec3(0,0,1)),DS(ivec3(1,0,1)),fc.x),mix(DS(ivec3(0,1,1)),DS(ivec3(1,1,1)),fc.x),fc.y),fc.z);
    vec3 st = ischState(float(tt), dqi); float bl = bloodAt(loc); isv = step(0.001, st.x + st.y); ` + glslFarbe('c', 'st', 'bl') + ` }
  float lnc = step(0.01, fwidth(isv)) * step(0.45, fract(dot(loc, vec3(0.105, 0.09, 0.098))));
  c = mix(c, vec3(0.92, 0.03, 0.03), lnc);
  oCol = vec4(pow(c, vec3(1.0/2.2))*0.97, 1.0);
}`;

/* Farben (0-255) der Hirnlappen (nach Nummer) und der Versorgungsgebiete */
var LAPPEN = [[200, 200, 200], [77, 133, 217], [242, 204, 77], [102, 184, 102], [217, 102, 115], [140, 102, 84], [224, 209, 173]];
var GEBIET = { ACA: [77, 128, 230], MCA: [235, 107, 77], PCA: [89, 184, 102], SCA: [242, 209, 77], AICA: [77, 204, 217], PICA: [173, 115, 217], BA: [217, 158, 115], VA: [191, 140, 115],
  PONT: [224, 179, 128], TPA: [140, 204, 140], TGA: [115, 173, 102], PCOM: [179, 217, 140], ACHA: [230, 153, 191], LSA: [242, 153, 115], HEUB: [128, 166, 242], ICA: [200, 80, 80], ACOM: [140, 160, 230] };
function feldFarbe(nr) {   /* Rindenfeld: Farbton nach der Nummer */
  var H = (nr * 0.618034) % 1, T = function (b) { var y = (b + H * 12) % 12; return 0.62 - 0.45 * 0.38 * Math.max(-1, Math.min(y - 3, 9 - y, 1)); };
  return [T(0) * 255, T(8) * 255, T(4) * 255];
}
/* Zerlegen: Verschiebung der Teile (mm); wohin innere Strukturen gehoeren (sonst Teil C) */
var VERSATZ = { A: [20, 14, 30], B: [36, -5, -8], C: [11, 17, -30], D: [17, -38, -27] };
var INNEN_TEIL = { Balken: 'A', Hippocampus: 'B', Amygdala: 'B', Nucleus_dentatus: 'D' };
var SCHNITT_BEREICH = { horizontal: [-95, 65], frontal: [-90, 85], sagittal: [-70, 70] };
var SEITE = { L: 'links', R: 'rechts' };
/* Gewebe-Nummer im Volumen -> innere Struktur */
var KERN_NR = { 3: 'Nucleus_caudatus', 4: 'Putamen', 5: 'Globus_pallidus', 6: 'Thalamus', 7: 'Capsula_interna', 9: 'Hippocampus', 10: 'Balken', 11: 'Fornix', 16: 'Nucleus_dentatus' };
var ENDARTERIEN = ['LSA', 'HEUB', 'ACHA', 'TPA', 'TGA', 'PONT'];   /* ohne Umgehungswege: das Gewebe stirbt schneller */
var GROSS = ['A. carotis interna', 'A. cerebri media M1', 'A. basilaris', 'A. vertebralis', 'A. cerebri posterior P1', 'A. cerebri anterior A1'];
var MITTEL = ['A. cerebri media M2 superior', 'A. cerebri media M2 inferior', 'A. cerebri posterior P2', 'A. cerebri anterior A2', 'A. superior cerebelli', 'A. inferior anterior cerebelli', 'A. inferior posterior cerebelli'];
function hat(liste, x) { return liste.indexOf(x) >= 0; }
function uhrText(t) { t = Math.floor(t); return t < 60 ? t + ' min' : Math.floor(t / 60) + ' h ' + String(t % 60).padStart(2, '0') + ' min'; }
function nameVon(a) { return a.name + (a.side === 'M' ? '' : ' (' + SEITE[a.side] + ')'); }
/* Schlagaderblut wie in den anderen Organen: Tempo nach Gefaessweite (mm/s im Modell), Zeitabstand der Teilchen (s) */
var BLUT = { TAKT: 0.34, GEFAESS: 0xC42C22, TEIL: 0xFFA08C, GLUT: 0xE05A48 };
function tempoFuer(r) { return 12 + 50 * Math.min(1, r / 2); }
/* Beschriftung: art 'lappen' (Nummern), 'feld' (Name des Feldes) oder 'arterie' (Anfang des Namens); h = auch auf dem Handy */
var NAMEN = [
  { id: 'stirn', de: 'Stirnlappen', lat: 'Lobus frontalis', art: 'lappen', w: 1, h: 1 },
  { id: 'scheitel', de: 'Scheitellappen', lat: 'Lobus parietalis', art: 'lappen', w: 2, h: 1 },
  { id: 'schlaefen', de: 'Schläfenlappen', lat: 'Lobus temporalis', art: 'lappen', w: 3, h: 1 },
  { id: 'hinterhaupt', de: 'Hinterhauptlappen', lat: 'Lobus occipitalis', art: 'lappen', w: 4, h: 1 },
  { id: 'kleinhirn', de: 'Kleinhirn', lat: 'Cerebellum', art: 'lappen', w: 5, h: 1 },
  { id: 'bruecke', de: 'Brücke', lat: 'Pons', art: 'feld', w: 'Brücke (Pons)', h: 1 },
  { id: 'mark', de: 'Verlängertes Mark', lat: 'Medulla oblongata', art: 'feld', w: 'Verlängertes Mark (Medulla oblongata)' },
  { id: 'aca', de: 'Vordere Hirnarterie', lat: 'Arteria cerebri anterior', art: 'arterie', w: 'A. cerebri anterior' },
  { id: 'mca', de: 'Mittlere Hirnarterie', lat: 'Arteria cerebri media', art: 'arterie', w: 'A. cerebri media', h: 1 },
  { id: 'pca', de: 'Hintere Hirnarterie', lat: 'Arteria cerebri posterior', art: 'arterie', w: 'A. cerebri posterior' },
  { id: 'ba', de: 'Basilararterie', lat: 'Arteria basilaris', art: 'arterie', w: 'A. basilaris', h: 1 },
  { id: 'ica', de: 'Innere Halsschlagader', lat: 'Arteria carotis interna', art: 'arterie', w: 'A. carotis interna' },
  { id: 'va', de: 'Wirbelarterie', lat: 'Arteria vertebralis', art: 'arterie', w: 'A. vertebralis' }
];

/* Bedienelemente (Markup); die Reiter mit den Texten des Ausgangsmodells stehen in REITER */
var MARKUP = `<div id="title">
  <div class="kicker">Gehirn &middot; Encephalon</div>
  <h1>Aufbau, Blutversorgung &amp; <em>Schlaganfall</em></h1>
  <div class="sub">Drehen, zerlegen, schneiden – und im Gefäßsystem einen Schlaganfall auslösen, im Zeitraffer verfolgen und behandeln.</div>
</div>

<div class="panel" id="tools">
  <div class="trow">
    <span class="cap">Ausschnitt</span>
    <button id="camrechts" class="gh on">Rechts</button>
    <button id="camlinks" class="gh">Links</button>
    <button id="camvorn" class="gh">Vorn</button>
    <button id="camoben" class="gh">Oben</button>
    <button id="camunten" class="gh" title="Hirnbasis mit dem Gefäßring (Circulus arteriosus Willisii)">Unten</button>
    <button id="caminnen" class="gh" title="Innenfläche der rechten Hälfte, die linke ist ausgeblendet">Innen</button>
    <button id="bNeuron" class="gh" title="Zur Nervenzelle – ein winziges Stück der primär-motorischen Rinde, stark vergrößert">Neuron</button>
  </div>
  <div class="trow">
    <span class="cap">Ansicht</span>
    <button id="art" class="gh on" title="Schaltet die Arterien ein oder aus">Arterien</button>
    <button id="innen" class="gh" title="Schaltet innere Strukturen (Kerne, Ventrikel, Balken) ein oder aus">Innere Strukturen</button>
    <button id="bLab" class="gh on">Beschriftung</button>
  </div>
  <div class="trow">
    <span class="cap">Strömung</span>
    <button id="bPlay" class="gh on">Pause</button>
    <button id="bS0" class="gh">langsam</button>
    <button id="bS1" class="gh on">normal</button>
    <button id="bS2" class="gh">schnell</button>
  </div>
</div>

<div class="panel" id="rail">
<div class="tabs" id="reiter"></div>
<div class="gpane" id="tabStrukturen"></div>
@@REITER@@
<div class="gpane" id="tabBefund" hidden><p class="s">Zuerst im Reiter „Krankheiten“ einen Verschluss oder eine Blutung auslösen.</p></div>
</div>

<div class="panel" id="befund" hidden aria-label="Befund"></div>
<div class="panel" id="zeit" hidden><b id="uhr2"></b><button id="startStop2" class="gh">Start</button></div>
<div class="panel" id="info" aria-live="polite"><button class="cls" id="bCls" aria-label="Schließen">&times;</button><h3 id="iDe"></h3><div id="iZeilen"></div><button class="gh" id="iOpen" style="display:none" title="Zur Nervenzelle – ein winziges Stück der primär-motorischen Rinde, stark vergrößert">Neuron</button></div>`;
function aufbauen(umg) {
var canvas = umg.canvas, renderer = umg.renderer, scene = umg.szene, camera = umg.kamera, envTex = umg.envTex;
umg.bereich.innerHTML = MARKUP.replace('@@REITER@@', function () { return REITER; });

var abgebaut = false, bereit = false;
var $ = function (id) { return document.getElementById(id); };
var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
var setLoad = function (f, t) { $('bootBar').style.width = Math.round(f * 100) + '%'; if (t) $('bootSt').textContent = t; return new Promise(function (r) { setTimeout(r, 0); }); };
function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; return n; }
function leeren(n) { while (n.firstChild) n.removeChild(n.firstChild); }
function druck(id, an) { var b = $(id); b.setAttribute('aria-pressed', String(!!an)); b.classList.toggle('on', !!an); }
var sparsam = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var schmal = function () { return window.innerWidth <= 1000; };

/* =====================================================================
   4. Modell: Teile, Schnittflaechen, innere Strukturen, Arterien
   ===================================================================== */
/* Zustand der Ansicht */
var I = { farbe: 'natur', zerlegt: 0, deckend: 1, innen: false, arterien: true, schnitt: 'aus', lage: 0.45, L: true, R: true, werkzeug: null, kollat: 'gut', antikoag: false };
/* gemeinsame Uniforms aller Materialien */
var U = { uBr: { value: null }, uSimT: { value: 0 }, uColF: { value: 1.3 }, uCareF: { value: 1 }, uBleed: { value: new THREE.Vector4(0, 0, 0, -1) }, uSab: { value: new THREE.Vector4(0, 0, 0, -1) },
  uFlowT: { value: 0 }, uHideL: { value: 0 }, uHideR: { value: 0 }, uLyse: { value: 0 }, uSicht: { value: 1 } };   /* uSicht: Ausblenden bei der Fahrt zum Neuron (die Grenzlinie setzt sonst die Deckkraft) */
var clipVorher = renderer.localClippingEnabled; renderer.localClippingEnabled = true;
var root = FORM.gruppeStellen(new THREE.Group()); root.name = 'Gehirn'; scene.add(root);
/* Kopflicht: folgt der Kamera, damit Hirnbasis und Innenflaeche nicht im Dunkeln liegen */
var lampen = new THREE.Group(), lampe = new THREE.DirectionalLight(0xffffff, 0.3); lampen.add(lampe); scene.add(lampen);
var META = null, TEIL = [], KERNE = [], gefaesse = null, gerinnsel = null, haematom = null, katheter = null;
var VOL = null, TERR = null, volTex = null, terrTex = null, PALETTE = [];
var ebene = new THREE.Plane(V(0, 0, -1), 0), tris = { gesamt: 0 };
var leichtNetz = null;                                     /* leichte Fassung der Oberflaeche, unsichtbar: nur fuer Sichtpruefungen */

function std(farbe, rough, o) {
  var m = new THREE.MeshStandardMaterial(Object.assign({ color: typeof farbe === 'number' ? Kern.srgb(farbe) : farbe, roughness: rough, metalness: 0, envMap: envTex, envMapIntensity: 0.2, clippingPlanes: [] }, o || {}));
  return m;
}
function tex3d(daten, form) {
  var t = new THREE.DataTexture3D(daten, form[0], form[1], form[2]);
  t.format = THREE.RedIntegerFormat; t.type = THREE.UnsignedByteType; t.internalFormat = 'R8UI';
  t.minFilter = t.magFilter = THREE.NearestFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}
function hirnMaterial() {
  var m = std(0xffffff, 0.55, { vertexColors: true });
  m.color.setScalar(HELL);
  m.onBeforeCompile = function (sh) {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTerr; attribute float aDq; varying vec3 vSt; varying float vBl; varying float vIs; varying vec3 vPos;\n' + GLSL_ZUSTAND)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSt = ischState(aTerr, aDq); vBl = bloodAt(transformed); vIs = step(0.001, vSt.x + vSt.y); vPos = transformed;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSt; varying float vBl; varying float vIs; varying vec3 vPos;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + glslFarbe('diffuseColor.rgb', 'vSt', 'vBl') + GLSL_GRENZE + '\ndiffuseColor.a *= uSicht;');
    sh.fragmentShader = 'uniform float uSicht;\n' + sh.fragmentShader;
  };
  return m;
}
var HELL = 0.76;   /* die Lichter des Rahmens sind heller als die des Ausgangsmodells */
function schnittMaterial(teil) {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.BackSide, vertexShader: GLSL_SCHNITT_V, fragmentShader: GLSL_SCHNITT_F,
    uniforms: Object.assign({ uVol: { value: volTex }, uPal: { value: PALETTE }, uOrigin: { value: new THREE.Vector3().fromArray(META.volume.origin) }, uVS: { value: META.volume.vs },
      uShape: { value: new THREE.Vector3().fromArray(META.volume.shape) }, uPlane: { value: V(0, 0, 0) }, uPlaneC: { value: 0 }, uOffset: { value: teil.versatz }, uWorldInv: { value: new THREE.Matrix4() },
      uTer: { value: terrTex }, uDist: { value: ABST.tex } }, U) });
}
function geoVon(D, p) {
  var g = new THREE.BufferGeometry(), q = D.feld(p.pos, Int16Array, 3), pos = new Float32Array(q.length), i;
  for (i = 0; i < q.length; i++) pos[i] = q[i] * META.scale;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(D.feld(p.nor, Int8Array, 3), 3, true));
  g.setIndex(new THREE.BufferAttribute(D.index(p.idx), 1));
  g.computeBoundingSphere();
  tris.gesamt += g.index.count / 3;
  return g;
}
async function bauen() {
  if (!renderer.capabilities.isWebGL2) throw new Error('Das Gehirn-Modell braucht einen aktuellen Browser (WebGL 2).');
  await setLoad(0.05, 'Modelldaten'); if (abgebaut) return;
  var df = await Kern.formLaden('gehirndaten'); if (abgebaut) return;
  await setLoad(0.3, 'Auspacken'); if (abgebaut) return;
  var D = await FORM.entpacken(df.daten); if (abgebaut) return;
  META = D.meta;
  VOL = D.block(META.volume.data); TERR = D.block(META.volT);
  volTex = tex3d(VOL, META.volume.shape); terrTex = tex3d(TERR, META.volume.shape);
  META.palette.forEach(function (c) { PALETTE.push(V(Math.pow(c[0] / 255, 2.2), Math.pow(c[1] / 255, 2.2), Math.pow(c[2] / 255, 2.2))); });
  abstandAnlegen(); netzAnlegen();
  await setLoad(0.45, 'Hirnoberfläche'); if (abgebaut) return;
  for (var i = 0; i < META.pieces.length; i++) {
    var p = META.pieces[i], g = geoVon(D, p);
    var T = { n: p.n, geo: g, teil: p.part, seite: p.side, versatz: V(0, 0, 0), zurueck: 1, nat: D.feld(p.nat, Uint8Array, 3), lappen: D.block(p.lobe), feld: D.block(p.area), terr: D.block(p.terr),
      art: D.block(p.flags), tiefe: D.block(p.dep), dq: new Uint8Array(p.n), liste: [] };   /* art: Bit 1 = Schnittflaeche, Bit 2 = ohne Rindenfeld */
    g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(p.n * 3), 3, true));
    g.setAttribute('aTerr', new THREE.BufferAttribute(T.terr, 1));
    g.setAttribute('aDq', new THREE.BufferAttribute(T.dq, 1));
    T.mat = hirnMaterial();
    T.netz = new THREE.Mesh(g, T.mat); T.netz.userData.stueck = T; root.add(T.netz);
    T.deckel = new THREE.Mesh(g, schnittMaterial(T)); T.deckel.visible = false; root.add(T.deckel);
    TEIL.push(T);
    await setLoad(0.45 + 0.3 * (i + 1) / META.pieces.length); if (abgebaut) return;
  }
  META.inner.forEach(function (r) {
    var id = r.name.replace(/_(R|L)$/, ''), c = INNEN[id] ? INNEN[id].col : [200, 200, 200];
    var m = new THREE.Mesh(geoVon(D, r), std(new THREE.Color(c[0] / 255, c[1] / 255, c[2] / 255).multiplyScalar(HELL), 0.5));
    m.visible = false; m.userData.innen = id; root.add(m);
    KERNE.push({ netz: m, id: id, seite: r.name.slice(-1), teil: INNEN_TEIL[id] || 'C' });
  });
  await setLoad(0.8, 'Arterien'); if (abgebaut) return;
  arterienBauen(); herdBauen(); zaehlen();
  await setLoad(0.9, 'Beschriftung'); if (abgebaut) return;
  var L = await FORM.leicht(); if (abgebaut) return;
  leichtNetz = new THREE.Mesh(FORM.leichtGeo(L), new THREE.MeshBasicMaterial()); leichtNetz.visible = false; root.add(leichtNetz);
  root.updateMatrixWorld(true);
  stroemungBauen(); strukturenListe(); ankerSammeln();
  stromSetzen(wege(false));
  faerben(); stellen();
}
function arterienBauen() {
  var knoten = [], seite = [], off = META.graph.offsets;
  var g = FORM.rohre(META.arteries, 8, function (a, i) { knoten.push(off[a] + i); var s = META.arteries[a].side; seite.push(s === 'L' ? 1 : s === 'R' ? 2 : 0); });
  var n = knoten.length;
  ['aS', 'aWeg', 'aWahl'].forEach(function (k) { g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n), 1)); });
  g.setAttribute('aSd', new THREE.BufferAttribute(new Float32Array(seite), 1));
  g.computeBoundingSphere(); tris.gesamt += g.index.count / 3;
  /* schreibt keine Tiefe: das stroemende Blut wird danach gezeichnet und ist so durch die Wand zu sehen (wie in den anderen Organen) */
  var m = std(BLUT.GEFAESS, 0.4, { transparent: true, opacity: 0.9, depthWrite: false });
  m.onBeforeCompile = function (sh) {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aS; attribute float aSd; attribute float aWeg; attribute float aWahl; varying float vS; varying float vSd; varying float vPa; varying float vWa;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = aS; vSd = aSd; vPa = aWeg; vWa = aWahl;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vS; varying float vSd; varying float vPa; varying float vWa; uniform float uFlowT; uniform float uHideL; uniform float uHideR; uniform float uLyse;')
      .replace('#include <color_fragment>', `#include <color_fragment>
if((vSd > 0.5 && vSd < 1.5 && uHideL > 0.5) || (vSd > 1.5 && uHideR > 0.5)) discard;
if(vS < 0.0){ diffuseColor = vec4(0.012, 0.01, 0.01, 1.0); }
if(vPa > 0.5 && uLyse > 0.5 && vS >= 0.0){ float ph2 = fract(vS/10.0 - uFlowT*1.6); float q2 = smoothstep(0.0, 0.15, ph2)*(1.0 - smoothstep(0.15, 0.55, ph2));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.70, 0.02), 0.45 + 0.5*q2); diffuseColor.a = 0.92; }
if(vWa > 0.5){ diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.55, 0.08), 0.8); diffuseColor.a = max(diffuseColor.a, 0.85); }
diffuseColor.a *= uSicht;`);
    sh.fragmentShader = 'uniform float uSicht;\n' + sh.fragmentShader;
  };
  gefaesse = new THREE.Mesh(g, m); gefaesse.userData.knoten = Uint16Array.from(knoten); root.add(gefaesse);
}
function herdBauen() {
  var g = new THREE.SphereGeometry(1, 28, 18), p = g.attributes.position, i;
  for (i = 0; i < p.count; i++) {
    var x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + 0.12 * (Math.sin(3 * x + 0.5) + Math.sin(4 * y + 1) + Math.sin(5 * z + 2)) / 3;
    p.setXYZ(i, x * q, y * q, z * q);
  }
  g.computeVertexNormals();
  haematom = new THREE.Mesh(g, std(0x7A0C0C, 0.45)); haematom.visible = false; root.add(haematom);
  gerinnsel = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), std(0x1A1414, 0.8)); gerinnsel.visible = false; root.add(gerinnsel);
}

/* =====================================================================
   5. Darstellung: Farben, Lage der Teile, Schnitt, Durchsicht
   ===================================================================== */
var wahl = null;   /* gewaehlte Struktur: { art: 'feld' | 'innen' | 'arterie', w: Name, seite: 'L' | 'R' | null (beide) } */
function faerben() {
  var A = META.arteries, wf = wahl && wahl.art === 'feld' ? META.areas.indexOf(wahl.w) : -1;
  TEIL.forEach(function (T) {
    var o = T.geo.attributes.color.array, i, da = wf >= 0 && (!wahl.seite || wahl.seite === T.seite);
    for (i = 0; i < T.n; i++) {
      var r = T.nat[i * 3], g = T.nat[i * 3 + 1], b = T.nat[i * 3 + 2], c = null, k;
      if (!(T.art[i] & 3)) {
        if (I.farbe === 'lappen') c = LAPPEN[T.lappen[i]] || LAPPEN[0];
        else if (I.farbe === 'areale') c = FELDF[T.feld[i]];
        else if (I.farbe === 'versorgung') { var a = A[T.terr[i]]; k = 0.82 + 0.3 * ((a.name.length * 7) % 10) / 9; c = GEBIET[a.terr] || [180, 180, 180]; c = [c[0] * k, c[1] * k, c[2] * k]; }
        if (c) { k = 1 - 0.4 * T.tiefe[i] / 255; r = c[0] * k; g = c[1] * k; b = c[2] * k; }
        if (da && T.feld[i] === wf) { k = 1 - 0.5 * T.tiefe[i] / 255; r = r * 0.2 + 0.8 * 250 * k; g = g * 0.2 + 0.8 * 165 * k; b = b * 0.2 + 0.8 * 40 * k; }
      }
      o[i * 3] = Math.min(255, r); o[i * 3 + 1] = Math.min(255, g); o[i * 3 + 2] = Math.min(255, b);
    }
    T.geo.attributes.color.needsUpdate = true;
  });
}
var FELDF = []; for (var fi = 0; fi < 256; fi++) FELDF.push(feldFarbe(fi));
function arterieFaerben() {
  var at = gefaesse.geometry.attributes.aWahl, kn = gefaesse.userData.knoten;
  for (var i = 0; i < kn.length; i++) { var a = META.arteries[NETZ.zu[kn[i]]]; at.array[i] = wahl && wahl.art === 'arterie' && a.name === wahl.w && (!wahl.seite || a.side === wahl.seite) ? 1 : 0; }
  at.needsUpdate = true;
}
function legende() {
  var box = $('legende'), liste = [];
  leeren(box);
  if (I.farbe === 'lappen') liste = [['Stirnlappen', LAPPEN[1]], ['Scheitellappen', LAPPEN[2]], ['Schläfenlappen', LAPPEN[3]], ['Hinterhauptlappen', LAPPEN[4]], ['Kleinhirn', LAPPEN[5]], ['Hirnstamm und Zwischenhirn', LAPPEN[6]]];
  else if (I.farbe === 'versorgung') liste = [['A. cerebri anterior', GEBIET.ACA], ['A. cerebri media', GEBIET.MCA], ['A. cerebri posterior', GEBIET.PCA], ['A. superior cerebelli', GEBIET.SCA], ['A. inferior anterior cerebelli', GEBIET.AICA],
    ['A. inferior posterior cerebelli', GEBIET.PICA], ['A. basilaris (Brückenäste)', GEBIET.PONT], ['A. vertebralis', GEBIET.VA]];
  else box.appendChild(el('p', 'muted', I.farbe === 'areale' ? 'Jede Farbe ist ein Rindenfeld. Tippe darauf, um Name und Aufgabe zu sehen.' :
    'Naturfarben wie am Präparat. Schnittflächen zeigen Rinde (grau), Mark (weiß) und Kerne in Lehrfarben.'));
  liste.forEach(function (x) {
    var d = el('div', 'leg'), s = el('span', 'sw'); s.style.background = 'rgb(' + x[1].map(Math.round).join(',') + ')';
    d.appendChild(s); d.appendChild(el('span', null, x[0])); box.appendChild(d);
  });
}
function ebenen(m, liste) { if (m.clippingPlanes.length !== liste.length) m.needsUpdate = true; m.clippingPlanes = liste; }
function glas(m, an) { if (m.transparent !== an) { m.transparent = an; m.needsUpdate = true; } }
/* Lage, Sichtbarkeit, Schnitt und Durchsicht aller Teile nach dem Zustand I */
function stellen() {
  if (!META) return;
  var s = I.schnitt !== 'aus';
  root.updateMatrixWorld(true);
  if (s) {
    var b = SCHNITT_BEREICH[I.schnitt], c = b[1] - (b[1] - b[0]) * I.lage, n = { horizontal: V(0, 0, -1), frontal: V(0, -1, 0), sagittal: V(-1, 0, 0) }[I.schnitt];
    ebene.setFromNormalAndCoplanarPoint(n.clone().transformDirection(root.matrixWorld), n.clone().multiplyScalar(-c).applyMatrix4(root.matrixWorld));
  }
  var E = s ? [ebene] : [], O = I.deckend < 0.999, inv = root.matrixWorld.clone().invert(), ganz = I.zerlegt < 0.02;
  TEIL.forEach(function (T) {
    var k = I.zerlegt * T.zurueck, v = VERSATZ[T.teil], an = I[T.seite];
    T.versatz.set(v[0] * (T.seite === 'R' ? 1 : -1) * k, v[1] * k, v[2] * k);
    T.netz.position.copy(T.versatz); T.deckel.position.copy(T.versatz);
    T.netz.visible = an; glas(T.mat, O); T.mat.opacity = I.deckend; T.mat.depthWrite = !O; ebenen(T.mat, E);
    T.deckel.visible = an && s && !O;
    if (s) { var u = T.deckel.material.uniforms; u.uPlane.value.copy(ebene.normal); u.uPlaneC.value = ebene.constant; u.uWorldInv.value.copy(inv); }
  });
  KERNE.forEach(function (K) {
    var T = TEIL.filter(function (x) { return x.teil === K.teil && x.seite === K.seite; })[0];
    K.netz.position.copy(T.versatz);
    K.netz.visible = (I.innen || !!pk && !!PK_KERN[K.id]) && I[K.seite] && (O || I.zerlegt > 0.02 || s);
    ebenen(K.netz.material, E);
  });
  gefaesse.visible = I.arterien && ganz; ebenen(gefaesse.material, E); gefaesse.renderOrder = 3;
  if (blutNetz) { blutNetz.visible = gefaesse.visible; blutNetz.renderOrder = 4; ebenen(blutNetz.material, E); }
  [gerinnsel, haematom, katheter].forEach(function (m) { if (m) { glas(m.material, O); m.renderOrder = O ? 5 : 0; ebenen(m.material, E); } });
  gerinnsel.visible = !!d && d.typ === 'isch' && !d.offen && ganz;
  haematom.visible = !!d && d.typ === 'blut' && d.art !== 'sab' && ganz;
  U.uHideL.value = I.L ? 0 : 1; U.uHideR.value = I.R ? 0 : 1;
  if (PK) pkStellen(ganz, E);
  lv++;
}
function deckendSetzen(v) { I.deckend = v; $('durch').value = String(Math.round(v * 100)); $('durchWert').textContent = Math.round(v * 100) + ' %'; }
function haelfte(s, an) { I[s] = an; druck(s === 'L' ? 'links' : 'rechts', an); }
/* laufende Bewegungen (Zerlegen, Teil zurueck): je Bild aufgerufen, bis sie true liefern */
var lauf = {};
function bewege(name, dauer, f) { var t0 = performance.now(); lauf[name] = function (now) { var x = Math.min(1, Math.max(0, (now - t0) / dauer)); f(x * x * (3 - 2 * x)); stellen(); return x >= 1; }; }
function zerlegen(ziel) {
  var von = I.zerlegt;
  TEIL.forEach(function (T) { T.zurueck = 1; }); delete lauf.teil;
  bewege('zerlegen', 900, function (s) { I.zerlegt = von + (ziel - von) * s; $('expl').value = String(Math.round(I.zerlegt * 100)); $('explWert').textContent = Math.round(I.zerlegt * 100) + ' %'; });
}
function schnittAus() { if (I.schnitt !== 'aus') $('schnitt').querySelector('[data-v="aus"]').click(); }

/* =====================================================================
   6. Gefaessnetz: Wege des Blutes, stroemende Teilchen
   ===================================================================== */
var NETZ = null, brDaten = null, brTex = null;
function netzAnlegen() {
  var A = META.arteries, off = META.graph.offsets, n = off[off.length - 1];
  NETZ = { n: n, pos: new Float32Array(n * 3), r: new Float32Array(n), zu: new Uint16Array(n), nach: [], off: off, quellen: META.graph.sources, koll: new Set(META.graph.coll) };
  A.forEach(function (a, k) { a.pts.forEach(function (p, i) { var j = off[k] + i; NETZ.pos.set(p, j * 3); NETZ.zu[j] = k; NETZ.r[j] = a.r[Math.min(i, a.r.length - 1)] || 0.4; }); });
  for (var i = 0; i < n; i++) NETZ.nach.push([]);
  var P = NETZ.pos;
  META.graph.edges.forEach(function (e, nr) {
    var a = e[0], b = e[1], l = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]) + 0.01;
    NETZ.nach[a].push(b, l, nr); NETZ.nach[b].push(a, l, nr);
  });
  brDaten = new Float32Array(512);
  brTex = new THREE.DataTexture(brDaten, 128, 1, THREE.RGBAFormat, THREE.FloatType); brTex.minFilter = brTex.magFilter = THREE.NearestFilter;
  U.uBr.value = brTex; gebieteLeeren();
}
/* je Arterie: Beginn der Minderdurchblutung, Wiedereroeffnung (min), Endarterie */
function gebieteLeeren() {
  for (var i = 0; i < 128; i++) { brDaten[i * 4] = -1; brDaten[i * 4 + 1] = 1e9; brDaten[i * 4 + 2] = i < META.arteries.length && hat(ENDARTERIEN, META.arteries[i].terr) ? 1 : 0; brDaten[i * 4 + 3] = 0; }
  brTex.needsUpdate = true;
}
/* Kuerzeste Wege von den Zufluessen zu allen Punkten (Dijkstra mit Halde). mitVerschluss: das Blut nimmt die Umgehungswege, soweit vorhanden.
   Liefert { d: Weglaenge (Infinity = kein Blut), vor: Vorgaenger, folge: Punkte in der Reihenfolge der Weglaenge } */
function wege(mitVerschluss) {
  var n = NETZ.n, D = new Float64Array(n).fill(Infinity), vor = new Int32Array(n).fill(-1), folge = [], fertig = new Uint8Array(n);
  var zu = mitVerschluss && d && d.typ === 'isch' && !d.offen ? d.block : null, schwach = I.kollat !== 'gut';
  var hw = [], hk = [];
  function tausch(a, b) { var t = hw[a]; hw[a] = hw[b]; hw[b] = t; t = hk[a]; hk[a] = hk[b]; hk[b] = t; }
  function rein(w, k) { var i = hw.push(w) - 1; hk.push(k); while (i > 0) { var e = (i - 1) >> 1; if (hw[e] <= hw[i]) break; tausch(e, i); i = e; } }
  function raus() {
    var k = hk[0], w = hw.pop(), l = hk.pop();
    if (hw.length) { hw[0] = w; hk[0] = l; for (var i = 0; ;) { var a = 2 * i + 1, m = i; if (a < hw.length && hw[a] < hw[m]) m = a; if (a + 1 < hw.length && hw[a + 1] < hw[m]) m = a + 1; if (m === i) break; tausch(m, i); i = m; } }
    return k;
  }
  NETZ.quellen.forEach(function (q) { if (!zu || !zu.has(q)) { D[q] = 0; rein(0, q); } });
  while (hw.length) {
    var k = raus(); if (fertig[k]) continue;
    fertig[k] = 1; folge.push(k);
    for (var j = 0, N = NETZ.nach[k]; j < N.length; j += 3) {
      var z = N[j]; if (zu && zu.has(z) || schwach && NETZ.koll.has(N[j + 2])) continue;
      var w = D[k] + N[j + 1]; if (w < D[z]) { D[z] = w; vor[z] = k; rein(w, z); }
    }
  }
  return { d: D, vor: vor, folge: folge };
}
/* Strecken mit Laufzeiten: Ein Teilchen, das zur Zeit t am Zufluss startet, ist bei Laufzeit tau zur Zeit t + tau. An Gabeln laeuft das Blut in beide Aeste weiter. */
var blutNetz = null, STR = [], MAXT = 4000, uhr = 0, spielt = !sparsam, tempo = 1, BM = new THREE.Matrix4(), stromNeu = true;
function hash(i) { var s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); }
var QUER = []; for (var qi = 0; qi < 96; qi++) { var qa = 2 * PI * hash(qi), qz = 2 * hash(qi + 500) - 1, qr = Math.sqrt(1 - qz * qz); QUER.push([qr * Math.cos(qa), qr * Math.sin(qa), qz]); }
function stroemungBauen() {
  var m = std(BLUT.TEIL, 0.35, { transparent: true }); m.emissive = Kern.srgb(BLUT.GLUT).multiplyScalar(0.6);
  blutNetz = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), m, MAXT); blutNetz.frustumCulled = false; blutNetz.count = 0; root.add(blutNetz);
}
function stromSetzen(W) {
  var at = gefaesse.geometry.attributes.aS, kn = gefaesse.userData.knoten, i, P = NETZ.pos;
  for (i = 0; i < kn.length; i++) at.array[i] = isFinite(W.d[kn[i]]) ? W.d[kn[i]] : -1;
  at.needsUpdate = true;
  var tau = new Float64Array(NETZ.n), ende = new Float64Array(NETZ.n);
  STR = [];
  W.folge.forEach(function (b) {
    var a = W.vor[b]; ende[b] = 0; if (a < 0) { tau[b] = 0; return; }
    var l = W.d[b] - W.d[a], r = (NETZ.r[a] + NETZ.r[b]) / 2, dt = l / tempoFuer(r), x = P[b * 3] - P[a * 3], y = P[b * 3 + 1] - P[a * 3 + 1], z = P[b * 3 + 2] - P[a * 3 + 2], q = Math.hypot(x, y, z) || 1;
    tau[b] = tau[a] + dt;
    STR.push({ a: a, b: b, t0: tau[a], dt: dt, r0: NETZ.r[a], r1: NETZ.r[b], u: [x / q, y / q, z / q], s: META.arteries[NETZ.zu[b]].side });
  });
  for (i = W.folge.length - 1; i >= 0; i--) { var k = W.folge[i], v = W.vor[k]; ende[k] = Math.max(ende[k], tau[k]); if (v >= 0) ende[v] = Math.max(ende[v], ende[k]); }
  STR.forEach(function (S) { S.e = ende[S.b]; });
  stromNeu = true;
}
function stroemungBild() {
  if (!blutNetz || !blutNetz.visible || !(spielt || stromNeu)) return;
  stromNeu = false;
  var P = NETZ.pos, T = BLUT.TAKT, n = 0, i, k, b;
  for (i = 0; i < STR.length; i++) {
    var S = STR[i]; if (S.s === 'L' && !I.L || S.s === 'R' && !I.R) continue;
    for (k = Math.ceil((S.t0 - uhr) / T); ; k++) {
      var tt = uhr + k * T; if (tt >= S.t0 + S.dt) break;
      var f = (tt - S.t0) / S.dt, r = S.r0 + (S.r1 - S.r0) * f, aus = Math.min(1, (S.e - tt) / 0.12), viel = Math.max(0, Math.min(1, (r - 0.7) / 0.4));
      var x = P[S.a * 3] + (P[S.b * 3] - P[S.a * 3]) * f, y = P[S.a * 3 + 1] + (P[S.b * 3 + 1] - P[S.a * 3 + 1]) * f, z = P[S.a * 3 + 2] + (P[S.b * 3 + 2] - P[S.a * 3 + 2]) * f;
      for (b = 0; b < (viel > 0 ? 3 : 1); b++) {   /* weite Gefaesse: drei Teilchen nebeneinander */
        var q = QUER[(((k * 3 + b) % 96) + 96) % 96], c = q[0] * S.u[0] + q[1] * S.u[1] + q[2] * S.u[2], w = 0.5 * r * viel, g = r * (b ? 0.36 * viel : 0.62 - 0.24 * viel) * aus;
        if (g < 0.02 || n >= MAXT) continue;
        BM.makeScale(g, g, g); BM.setPosition(x + (q[0] - c * S.u[0]) * w, y + (q[1] - c * S.u[1]) * w, z + (q[2] - c * S.u[2]) * w);
        blutNetz.setMatrixAt(n++, BM);
      }
    }
  }
  blutNetz.count = n; blutNetz.instanceMatrix.needsUpdate = true;
}
$('bPlay').onclick = function () { spielt = !spielt; this.textContent = spielt ? 'Pause' : 'Abspielen'; this.classList.toggle('on', spielt); };
if (sparsam) { $('bPlay').textContent = 'Abspielen'; $('bPlay').classList.remove('on'); }
[['bS0', 0.35], ['bS1', 1], ['bS2', 2]].forEach(function (b) { $(b[0]).onclick = function () { tempo = b[1]; ['bS0', 'bS1', 'bS2'].forEach(function (id) { $(id).classList.toggle('on', id === b[0]); }); }; });

/* =====================================================================
   7. Schlaganfall: Verschluss oder Blutung, Zeitraffer, betroffene Gebiete
   ===================================================================== */
var d = null;   /* laufendes Ereignis: typ 'isch' | 'blut', a (Arterie), seite, p (Ort, mm), log ... */
var zeit = { t: 0, laeuft: false, tempo: 1, max: 1440, bis: 0 };   /* Minuten seit Symptombeginn */
var pflege = new Set(), aufgabe = null;
/* Abstand zum noch versorgten Gewebe in einem groben Raster (jede zweite Stelle des Volumens) */
var ABST = {};
function abstandAnlegen() {
  var f = META.volume.shape, cx = Math.ceil(f[0] / 2), cy = Math.ceil(f[1] / 2), cz = Math.ceil(f[2] / 2), n = cx * cy * cz, lab = new Uint8Array(n), ter = new Uint8Array(n), i = 0;
  for (var z = 0; z < cz; z++) for (var y = 0; y < cy; y++) for (var x = 0; x < cx; x++, i++) { var k = (2 * z * f[1] + 2 * y) * f[0] + 2 * x; lab[i] = VOL[k]; ter[i] = TERR[k]; }
  var daten = new Uint8Array(n);
  ABST = { cx: cx, cy: cy, cz: cz, n: n, lab: lab, ter: ter, daten: daten, tex: tex3d(daten, [cx, cy, cz]), d: new Float32Array(n), org: META.volume.origin, vs: META.volume.vs * 2, liste: new Int32Array(0) };
}
function rasterStelle(x, y, z) {
  var A = ABST, i = Math.round((x - A.org[0]) / A.vs), j = Math.round((y - A.org[1]) / A.vs), k = Math.round((z - A.org[2]) / A.vs);
  return i < 0 || j < 0 || k < 0 || i >= A.cx || j >= A.cy || k >= A.cz ? -1 : (k * A.cy + j) * A.cx + i;
}
function abstandRechnen() {
  var A = ABST, cx = A.cx, cy = A.cy, cz = A.cz, q = A.d, betr = new Uint8Array(256), i, x, y, z, m;
  d.isch.forEach(function (k) { betr[k] = 1; });
  for (i = 0; i < A.n; i++) q[i] = A.lab[i] && A.ter[i] !== 255 && !betr[A.ter[i]] ? 0 : 1e9;
  var nb = [], nw = [];
  for (z = -1; z <= 0; z++) for (y = -1; y <= 1; y++) for (x = -1; x <= 1; x++) if (z < 0 || y < 0 || y === 0 && x < 0) { nb.push((z * cy + y) * cx + x); nw.push(A.vs * Math.hypot(x, y, z)); }
  [1, -1].forEach(function (s) {   /* zwei Durchlaeufe: vorwaerts, rueckwaerts */
    for (z = s > 0 ? 1 : cz - 2; s > 0 ? z < cz - 1 : z > 0; z += s) for (y = s > 0 ? 1 : cy - 2; s > 0 ? y < cy - 1 : y > 0; y += s) {
      i = (z * cy + y) * cx + (s > 0 ? 1 : cx - 2);
      for (x = 1; x < cx - 1; x++, i += s) { var b = q[i]; if (b === 0) continue; for (m = 0; m < 13; m++) { var w = q[i + s * nb[m]] + nw[m]; if (w < b) b = w; } q[i] = b; }
    }
  });
  var L = [];
  for (i = 0; i < A.n; i++) { A.daten[i] = q[i] >= 63.75 ? 255 : Math.round(q[i] * 4); if (A.lab[i] && betr[A.ter[i]]) L.push(i); }
  A.liste = Int32Array.from(L); A.tex.needsUpdate = true;
  TEIL.forEach(function (T) {
    var p = T.geo.attributes.position.array, n = T.geo.attributes.normal; T.liste = [];
    for (var j = 0; j < T.n; j++) {
      if (!betr[T.terr[j]]) { T.dq[j] = 0; continue; }
      var k = rasterStelle(p[j * 3] - 0.9 * n.getX(j) / 127, p[j * 3 + 1] - 0.9 * n.getY(j) / 127, p[j * 3 + 2] - 0.9 * n.getZ(j) / 127);
      T.dq[j] = k < 0 ? 0 : A.daten[k]; if (!(T.art[j] & 3)) T.liste.push(j);
    }
    T.geo.attributes.aDq.needsUpdate = true;
  });
}
/* Groesse der Rindenfelder und Kerne je Seite (fuer Anteile), Mitte der tiefen Kerne (Ort tiefer Blutungen) */
var ZAHL = null;
function zaehlen() {
  var NA = META.areas.length, NL = 18, fl = new Uint32Array(2 * NA), ke = new Uint32Array(2 * NL), S = {}, A = ABST, i = 0;
  TEIL.forEach(function (T) { var s = T.seite === 'R' ? 1 : 0; for (var j = 0; j < T.n; j++) if (!(T.art[j] & 3)) fl[s * NA + T.feld[j]]++; });
  function dazu(k, x, y, z) { var c = S[k] || (S[k] = [0, 0, 0, 0]); c[0] += x; c[1] += y; c[2] += z; c[3]++; }
  A.seite = new Uint8Array(A.n);
  for (var z = 0; z < A.cz; z++) for (var y = 0; y < A.cy; y++) for (var x = 0; x < A.cx; x++, i++) {
    var l = A.lab[i]; if (!l) continue;
    var px = A.org[0] + x * A.vs, py = A.org[1] + y * A.vs, pz = A.org[2] + z * A.vs, s = px >= 0 ? 1 : 0;
    A.seite[i] = s; ke[s * NL + l]++;
    if (l === 4) dazu('putamen' + s, px, py, pz); else if (l === 6) dazu('thalamus' + s, px, py, pz); else if (l === 14 && pz > -44 && pz < -26) dazu('pons' + s, px * 0.5, py, pz);
  }
  var M = {}; Object.keys(S).forEach(function (k) { var c = S[k]; M[k] = V(c[0] / c[3], c[1] / c[3], c[2] / c[3]); });
  ZAHL = { NA: NA, NL: NL, feld: fl, kern: ke, mitte: M };
}
/* Zustand wie im Shader (ischState): 0 = nichts, 1 = bedroht, 2 = abgestorben, 3 = gerettet */
function zustand(a, dq) {
  var von = brDaten[a * 4], bis = brDaten[a * 4 + 1], t = zeit.t, mm = dq * 0.25, q;
  if (von < 0 || t < von) return 0;
  if (brDaten[a * 4 + 2] > 0.5) q = 60 - 45 * Math.min(1, Math.max(0, mm / 4));
  else if (mm < 2 && U.uColF.value > 1) q = 1e7;
  else q = 15 + 345 * Math.exp(-mm / 9) * U.uColF.value * U.uCareF.value;
  return Math.min(t, bis) - von >= q ? 2 : t >= bis ? 3 : 1;
}
function ausloesen(typ, knoten) {
  zuruecksetzen();
  var nr = NETZ.zu[knoten], a = META.arteries[nr], P = NETZ.pos, x = P[knoten * 3];
  d = { typ: typ, knoten: knoten, nr: nr, a: a, seite: a.side === 'M' ? (x >= 0 ? 'R' : 'L') : a.side, ct: false, tr: null, offen: false, log: [], lyse: false, te: false, rr: false, rev: false, op: null, coil: false, nimo: false,
    p: V(x, P[knoten * 3 + 1], P[knoten * 3 + 2]) };
  if (typ === 'isch') {
    var w = Math.round(((a.r[0] || 0.5) * 4 + 4) / 2), k; d.block = new Set();
    for (k = Math.max(NETZ.off[nr], knoten - w); k <= Math.min(NETZ.off[nr + 1] - 1, knoten + w); k++) d.block.add(k);
    var W = wege(true); d.isch = new Set();
    META.arteries.forEach(function (b, i) { if (!isFinite(W.d[NETZ.off[i + 1] - 1])) d.isch.add(i); });
    d.isch.forEach(function (i) { brDaten[i * 4] = 0; brDaten[i * 4 + 1] = 1e9; }); brTex.needsUpdate = true;
    stromSetzen(W); abstandRechnen();
    gerinnsel.position.copy(d.p); gerinnsel.scale.setScalar(Math.max((a.r[0] || 1) * 1.9, 1.2));
    notiz('Symptombeginn: Verschluss der ' + nameVon(a) + '.', 'bad');
  } else {
    d.isch = new Set(); d.art = blutungsart(a);
    if (d.art === 'sab') U.uSab.value.set(d.p.x, d.p.y, d.p.z, 4);
    else {
      var s = d.seite === 'L' ? -1 : 1, z = { kleinhirn: [s * 24, -60, -34], pons: [0, -24, -34], lobaer: [s * 26, -8, 14] }[d.art], m = ZAHL.mitte[d.art + (d.seite === 'R' ? 1 : 0)];
      d.weit = 0; d.dir = V(0, 0, 0);
      if (m) d.p = m.clone(); else if (z) { var q = V(z[0], z[1], z[2]); d.weit = d.p.distanceTo(q) * 0.8; d.dir = q.sub(d.p).normalize(); }
      d.ml = BLUTUNG[d.art].vend * 0.15; haematomSetzen();
    }
    notiz('Symptombeginn: ' + BLUTUNG[d.art].titel + ' aus ' + nameVon(a) + '.', 'bad');
  }
  if (schmal()) Kern.toast('Ausfälle und Verlauf stehen im Reiter „Befund“.');
  befund(); platz(); stellen(); bannerZeigen();
}
function zuruecksetzen() {
  wegLoeschen(); zeit.bis = 0; zeit.t = 0; d = null; laufen(false); U.uSimT.value = 0; gebieteLeeren(); U.uBleed.value.w = -1; U.uSab.value.w = -1;
  stromSetzen(wege(false)); uhrZeigen(); $('thErkl').textContent = ''; befund(); platz(); stellen();
}
function haematomZiel() {
  var v = BLUTUNG[d.art].vend;
  if (I.antikoag && !d.rev) v *= 2; if (d.rr) v *= 0.8; if (d.op !== null) v = Math.min(v, d.op);
  return v;
}
function haematomSetzen() {
  var r = Math.cbrt(3 * d.ml * 1000 / (4 * PI)), m = d.p.clone().addScaledVector(d.dir, Math.min(r * 0.9, d.weit));
  haematom.position.copy(m); haematom.scale.setScalar(r); U.uBleed.value.set(m.x, m.y, m.z, r); d.r = r; d.m = m;
}
function zeitSchritt(dt) {   /* dt in Minuten */
  zeit.t = Math.min(zeit.max, zeit.t + dt); U.uSimT.value = zeit.t;
  if (d.typ === 'isch' && d.tr !== null && !d.offen && zeit.t >= d.tr) {
    d.offen = true; stromSetzen(wege(true)); stellen(); notiz('Gefäß wieder offen (Rekanalisation). Noch lebendes Gewebe wird wieder durchblutet.', 'ok');
  }
  if (d.typ === 'blut') {
    if (d.art === 'sab') U.uSab.value.w = 4 + 46 * (1 - Math.exp(-zeit.t / 6));
    else {
      for (var r = dt, w = 45 * (I.antikoag && !d.rev ? 3 : 1); r > 0;) { var s = Math.min(2, r); r -= s; var z = haematomZiel(); if (z > d.ml) d.ml += (z - d.ml) * (1 - Math.exp(-s / w)); }
      haematomSetzen();
    }
  }
  therapieBild(); uhrZeigen();
  if (zeit.t >= zeit.max || zeit.bis && zeit.t >= zeit.bis) { zeit.bis = 0; laufen(false); befund(); }
}
function laufen(an) {
  zeit.laeuft = an && !!d && zeit.t < zeit.max;
  ['startStop', 'startStop2'].forEach(function (id) { $(id).textContent = zeit.laeuft ? 'Pause' : zeit.t > 0 ? 'Weiter' : 'Start'; druck(id, zeit.laeuft); });
}
function uhrZeigen() { var t = uhrText(zeit.t); $('uhr').textContent = t; $('uhr2').textContent = t; }
function notiz(text, art) { if (d) { d.log.push({ t: zeit.t, text: text, art: art || 'info' }); befund(); } }
function hinweis(t) { $('saHinweis').textContent = t; if (t && schmal()) Kern.toast(t); }
function werkzeug(w) {
  I.werkzeug = w; druck('wVerschluss', w === 'isch'); druck('wBlutung', w === 'blut'); canvas.style.cursor = w ? 'crosshair' : '';
  if (!w) { $('saHinweis').textContent = ''; return; }
  waehle(null);
  hinweis('Tippe jetzt im Modell auf eine Arterie. Die Durchsicht ist dafür erhöht; zoome für kleine Äste nah heran.');
  if (I.zerlegt > 0.02) zerlegen(0);
  if (!I.arterien) { I.arterien = true; druck('art', true); }
  if (I.deckend > 0.45) deckendSetzen(0.4);
  stellen();
}
/* Betroffene Rindenfelder und Kerne mit der Zahl der Stellen je Zustand (e[1..3]) */
function betroffen() {
  var F = new Map(), K = new Map(), A = ABST;
  function zu(M, k, z) { var c = M.get(k); if (!c) M.set(k, c = [0, 0, 0, 0]); c[z]++; }
  if (d.typ === 'isch') {
    TEIL.forEach(function (T) { var s = T.seite === 'R' ? 1 : 0; T.liste.forEach(function (j) { zu(F, T.feld[j] + '|' + s, zustand(T.terr[j], T.dq[j])); }); });
    A.liste.forEach(function (i) { var l = A.lab[i]; if (KERN_NR[l]) zu(K, l + '|' + A.seite[i], zustand(A.ter[i], A.daten[i])); });
  } else if (d.art !== 'sab') {
    var m = d.m, r = d.r + 1, rr = r * r;
    TEIL.forEach(function (T) {
      var s = T.seite === 'R' ? 1 : 0, p = T.geo.attributes.position.array;
      for (var j = 0; j < T.n; j++) if (!(T.art[j] & 3)) { var x = p[j * 3] - m.x, y = p[j * 3 + 1] - m.y, z = p[j * 3 + 2] - m.z; if (x * x + y * y + z * z < rr) zu(F, T.feld[j] + '|' + s, 2); }
    });
    for (var i = 0; i < A.n; i++) if (A.lab[i]) {
      var cx = i % A.cx, cy = Math.floor(i / A.cx) % A.cy, cz = Math.floor(i / (A.cx * A.cy)), a = A.org[0] + cx * A.vs - m.x, b = A.org[1] + cy * A.vs - m.y, c = A.org[2] + cz * A.vs - m.z;
      if (a * a + b * b + c * c <= rr) zu(K, A.lab[i] + '|' + A.seite[i], 2);
    }
  }
  var out = { felder: [], kerne: [] };
  F.forEach(function (e, k) {
    var q = k.split('|').map(Number), n = e[1] + e[2] + e[3], nm = META.areas[q[0]], ant = n / ZAHL.feld[q[1] * ZAHL.NA + q[0]];
    if (nm === 'Hypophyse' && d.typ === 'isch') return;
    if (n >= 40 && (ant >= 0.12 || n >= 900)) out.felder.push({ name: nm, s: q[1] ? 'R' : 'L', e: e });
  });
  K.forEach(function (e, k) {
    var q = k.split('|').map(Number), n = e[1] + e[2] + e[3];
    if (KERN_NR[q[0]] && n >= 4 && n / ZAHL.kern[q[1] * ZAHL.NL + q[0]] >= 0.1) out.kerne.push({ key: KERN_NR[q[0]], s: q[1] ? 'R' : 'L', e: e });
  });
  return out;
}
function ueberwiegt(e) { var n = e[1] + e[2] + e[3]; return e[2] >= 0.5 * n ? 2 : e[3] >= 0.5 * n ? 3 : 1; }
function befund() {
  var M = $('befund'), rolle = M.scrollTop; leeren(M);
  $('tabBefund').firstElementChild.hidden = !!d; M.hidden = !d;
  if (!d) return;
  var a = d.a;
  M.appendChild(el('h3', null, d.typ === 'isch' ? 'Hirninfarkt: Verschluss der ' + nameVon(a) : BLUTUNG[d.art].titel + (d.art === 'sab' ? '' : ' ' + SEITE[d.seite])));
  var t = 'Zeit seit Beginn: ' + uhrText(zeit.t);
  if (d.typ === 'isch') t += d.offen ? ' · Gefäß wieder offen' : d.tr !== null ? ' · Wiedereröffnung läuft' : ' · Gefäß verschlossen';
  else if (d.art !== 'sab') t += ' · Hämatom etwa ' + Math.round(d.ml) + ' ml';
  M.appendChild(el('p', 'muted', t));
  var b = d.typ === 'isch' ? klinik(a, true) : { titel: 'Typisches Bild', text: BLUTUNG[d.art].text }, k = el('div', 'kasten');
  k.appendChild(el('b', null, b.titel)); k.appendChild(el('p', null, b.text)); M.appendChild(k);
  if (d.typ === 'isch' && d.isch.size === 0) M.appendChild(el('p', null, 'Kein Infarkt: Das Blut erreicht alle Gebiete über Umgehungswege (Circulus arteriosus Willisii, Gegenseite). Stelle „Kollateralen schwach“ ein, um zu sehen, was ohne diesen Ausgleich passiert.'));
  else if (!(d.typ === 'blut' && d.art === 'sab')) gebieteText(M);
  if (d.log.length) {
    M.appendChild(el('h4', null, 'Verlauf'));
    var u = el('ul', 'log'); d.log.forEach(function (x) { u.appendChild(el('li', x.art, uhrText(x.t) + ': ' + x.text)); }); M.appendChild(u);
  }
  M.scrollTop = rolle;
}
function gebieteText(M) {
  var B = betroffen(), klein = function (n) { return n.indexOf('Kleinhirn') === 0 || n === 'Nucleus_dentatus'; };
  var gross = new Set(), kh = new Set(), nurStamm = true, stamm = ['Mittelhirn', 'Brücke (Pons)', 'Verlängertes Mark (Medulla oblongata)', 'Hirnnerven'], s = '';
  B.felder.forEach(function (x) { if (klein(x.name)) kh.add(x.s); else { gross.add(x.s); if (!hat(stamm, x.name)) nurStamm = false; } });
  B.kerne.forEach(function (x) { if (klein(x.key)) kh.add(x.s); else { gross.add(x.s); nurStamm = false; } });
  if (gross.size && nurStamm) s = 'Hirnstamm betroffen: typisch sind gekreuzte Ausfälle – Hirnnerven auf der Seite des Herdes, Lähmung oder Gefühlsstörung am Körper auf der Gegenseite, weil die langen Bahnen erst weiter unten kreuzen.';
  else if (gross.size === 2) s = 'Beide Seiten sind betroffen: Ausfälle können an beiden Körperhälften auftreten.';
  else if (gross.has('L')) s = 'Linke Seite betroffen: Lähmung und Gefühlsstörung zeigen sich rechts am Körper, weil die Bahnen zur Gegenseite kreuzen. Links liegen bei den meisten Menschen die Sprachzentren.';
  else if (gross.has('R')) s = 'Rechte Seite betroffen: Lähmung und Gefühlsstörung zeigen sich links am Körper, weil die Bahnen zur Gegenseite kreuzen. Rechts liegen Raumwahrnehmung und Aufmerksamkeit (Neglect).';
  if (kh.size) s += (s ? ' ' : '') + 'Das Kleinhirn wirkt dagegen auf dieselbe Körperseite: Gangunsicherheit und Zittern zeigen sich ' + (kh.size === 2 ? 'beidseits.' : kh.has('L') ? 'links.' : 'rechts.');
  if (s) M.appendChild(el('p', 's', s));
  var G = { 1: [], 2: [], 3: [] }, blut = d.typ === 'blut';
  B.felder.forEach(function (x) { G[blut ? 2 : ueberwiegt(x.e)].push([/rechts|links/.test(x.name) ? x.name : x.name + ' (' + SEITE[x.s] + ')', (AREALE[x.name] || {}).ausfall]); });
  B.kerne.forEach(function (x) { G[blut ? 2 : ueberwiegt(x.e)].push([INNEN[x.key].name + ' (' + SEITE[x.s] + ')', (INNEN_INFO[x.key] || {}).ausfall]); });
  var T = blut ? { 2: 'Durch die Blutung zerstört oder zusammengedrückt' } : { 2: 'Abgestorben (nicht mehr zu retten)', 1: 'Bedroht (Penumbra) – noch zu retten', 3: 'Gerettet durch Wiedereröffnung' };
  [2, 1, 3].forEach(function (z) {
    if (!G[z].length || !T[z]) return;
    M.appendChild(el('h4', 'g' + z, T[z]));
    var u = el('ul'); G[z].forEach(function (x) { var l = el('li'); l.appendChild(el('b', null, x[0])); if (x[1] && x[1] !== '–') l.appendChild(document.createTextNode(': ' + x[1])); u.appendChild(l); }); M.appendChild(u);
  });
  if (!B.felder.length && !B.kerne.length) M.appendChild(el('p', 'muted', 'Noch keine größeren Gebiete betroffen.'));
  if (blut && (d.art === 'kleinhirn' ? d.ml >= 15 : d.art === 'pons' || d.ml >= 30))
    M.appendChild(el('p', 'warn', 'Raumforderung: Das Hämatom drückt auf das umliegende Gehirn. Hirndruckzeichen beobachten: Kopfschmerz, Erbrechen, zunehmende Bewusstseinsstörung, Pupillen ungleich.'));
}

/* =====================================================================
   8. Therapie: Massnahmen, Lyse und Katheter im Bild
   ===================================================================== */
function wiederOffen(t) { if (d.tr !== null && d.tr <= t) return; d.tr = t; d.isch.forEach(function (i) { brDaten[i * 4 + 1] = t; }); brTex.needsUpdate = true; }
var MASSNAHMEN = {
  ct: function () {
    d.ct = true;
    if (d.typ === 'isch') return notiz('Bildgebung: keine Blutung. Gefäßdarstellung zeigt den Verschluss: ' + d.a.name + '.' + (hat(GROSS, d.a.name) ? ' Großer Gefäßverschluss: Thrombektomie prüfen.' : ''), 'info');
    if (d.art === 'sab') return notiz('Bildgebung: Blut in den Zisternen an der Hirnbasis (Subarachnoidalblutung). Gefäßdarstellung: Aneurysma an der ' + d.a.name + '.', 'warn');
    notiz('Bildgebung: Blutung im Hirngewebe, etwa ' + Math.round(d.ml) + ' ml. Keine Lyse!', 'warn');
  },
  lyse: function () {
    if (!d.ct) return notiz('Lyse abgelehnt: Ohne Bildgebung keine Lyse. Erst muss eine Blutung ausgeschlossen werden.', 'warn');
    if (d.typ === 'blut') return notiz('Lyse verboten: Es blutet! Ein Gerinnsel-Auflöser würde die Blutung massiv verstärken.', 'bad');
    if (d.offen) return notiz('Das Gefäß ist schon wieder offen.', 'info');
    if (d.lyse) return notiz('Die Lyse läuft bereits.', 'info');
    if (d.isch.size === 0) return notiz('Kein Infarktgebiet: Die Umgehungskreisläufe versorgen alles. Eine Lyse wäre hier nicht angezeigt.', 'info');
    if (zeit.t > 540) return notiz('Lyse nicht mehr möglich: Das Zeitfenster (bis 9 Stunden mit passender Bildgebung) ist überschritten.', 'warn');
    d.lyse = true;
    if (zeit.t > 270) notiz('Nach 4,5 Stunden nur noch, wenn die Bildgebung rettbares Gewebe zeigt (Mismatch). Im Modell angenommen.', 'info');
    var gr = hat(GROSS, d.a.name), min = hat(MITTEL, d.a.name) ? 60 : 30;
    if (gr) notiz('Lyse gegeben (Alteplase – Actilyse® oder Tenecteplase – Metalyse®). Das Gerinnsel in diesem großen Gefäß löst sich damit allein meist nicht: Thrombektomie!', 'warn');
    else { wiederOffen(zeit.t + min); notiz('Lyse gegeben (Alteplase – Actilyse® oder Tenecteplase – Metalyse®). Das Gerinnsel löst sich in etwa ' + min + ' Minuten auf. Danach Blutdruck- und Blutungskontrolle, 24 Stunden keine Thrombozytenhemmer.', 'ok'); }
    d.lyBild = { t0: zeit.t, t1: gr ? zeit.t + 60 : d.tr, voll: !gr }; wegZeigen(); laufen(true);
    notiz('Im Modell: Das Medikament (gelb) strömt mit dem Blut bis zum Gerinnsel und löst es auf. Der Zeitraffer läuft.', 'info');
  },
  thrombektomie: function () {
    if (!d.ct) return notiz('Thrombektomie abgelehnt: Ohne Bildgebung mit Gefäßdarstellung weiß niemand, wo das Gerinnsel sitzt.', 'warn');
    if (d.typ === 'blut') return notiz('Keine Thrombektomie: Es liegt kein Gefäßverschluss vor, sondern eine Blutung.', 'warn');
    if (d.offen) return notiz('Das Gefäß ist schon wieder offen.', 'info');
    if (d.te) return notiz('Die Thrombektomie läuft bereits.', 'info');
    var mi = hat(MITTEL, d.a.name), ba = d.a.terr === 'BA';
    if (!hat(GROSS, d.a.name) && !mi) return notiz('Thrombektomie nicht möglich: Das Gefäß ist zu klein und zu weit außen für den Katheter. Hier hilft die Lyse.', 'warn');
    if (zeit.t > 1440 && !ba) return notiz('Zeitfenster überschritten (bis 24 Stunden).', 'warn');
    d.te = true;
    if (mi) notiz('Einzelfallentscheidung bei diesem Gefäß; im Modell wird thrombektomiert.', 'info');
    if (zeit.t > 360 && !ba) notiz('Mehr als 6 Stunden: nur bei passender Bildgebung (noch rettbares Gewebe). Im Modell angenommen.', 'info');
    wiederOffen(zeit.t + 45);
    notiz('Thrombektomie: Katheter über die Leiste, das Gerinnsel wird herausgezogen. Gefäß in etwa 45 Minuten offen.', 'ok');
    d.teBild = { t0: zeit.t, t1: d.tr }; wegZeigen(); laufen(true);
    notiz('Im Modell: Der Katheter (grau) wird bis zum Gerinnsel vorgeschoben und zieht es heraus. Der Zeitraffer läuft.', 'info');
  },
  rr: function () {
    if (d.typ === 'isch') return notiz('Beim Hirninfarkt wird der Blutdruck meist nicht gesenkt: Das bedrohte Gewebe braucht Druck. Gesenkt wird erst bei sehr hohen Werten und vor einer Lyse (unter 185/110 mmHg).', 'info');
    if (d.art === 'sab') { d.rr = true; return notiz('Blutdruck kontrolliert gesenkt, bis das Aneurysma ausgeschaltet ist (Schutz vor Nachblutung).', 'ok'); }
    if (d.rr) return notiz('Blutdrucksenkung läuft bereits.', 'info');
    d.rr = true; notiz('Blutdruck gesenkt (z. B. Urapidil – Ebrantil®), Ziel systolisch höchstens 140 mmHg. Das Hämatom wächst langsamer und weniger.', 'ok');
  },
  gerinnung: function () {
    if (d.typ === 'isch') return notiz('Beim Hirninfarkt nicht angezeigt.', 'info');
    if (!I.antikoag) return notiz('Die Person nimmt im Modell keinen Blutverdünner (Reiter Schlaganfall). Gegenmittel sind nicht nötig.', 'info');
    if (d.rev) return notiz('Gerinnung ist bereits normalisiert.', 'info');
    d.rev = true; notiz('Gerinnung normalisiert (Gegenmittel je nach Blutverdünner). Das Hämatom hört auf, verstärkt zu wachsen.', 'ok');
  },
  op: function () {
    if (d.typ === 'isch') return notiz(d.isch.size > 20 ? 'Bei großem Mediainfarkt mit Schwellung kann eine Entlastungs-Kraniektomie Leben retten: Ein Teil der Schädeldecke wird entfernt, damit das Gehirn Platz hat.' : 'Bei diesem Infarkt ist keine Operation angezeigt.', 'info');
    if (d.art === 'sab') return notiz('Bei der Subarachnoidalblutung wird das Aneurysma ausgeschaltet (Coiling oder Clipping); bei Liquoraufstau externe Ventrikeldrainage.', 'info');
    if (hat(['putamen', 'thalamus', 'pons'], d.art)) return notiz('Tiefe Blutungen werden meist nicht operiert: Der Weg durch gesundes Gehirn würde mehr schaden. Bei Einbruch in die Ventrikel und Aufstau: externe Ventrikeldrainage.', 'info');
    if (d.op !== null) return notiz('Bereits operiert.', 'info');
    if (d.art === 'kleinhirn' && d.ml < 10 || d.art === 'lobaer' && d.ml < 30) return notiz('Das Hämatom ist (noch) klein: zunächst engmaschig beobachten (Bewusstsein, Pupillen, Ausfälle). Operiert wird, wenn es wächst oder auf die Umgebung drückt.', 'info');
    d.ml *= 0.35; d.op = d.ml; haematomSetzen(); stellen();
    notiz(d.art === 'kleinhirn' ? 'Operative Entlastung der Kleinhirnblutung: Druck auf Hirnstamm und 4. Ventrikel ist weg – lebensrettend.' : 'Hämatom operativ entfernt. Zerstörtes Gewebe bleibt zerstört, aber der Druck auf die Umgebung sinkt.', 'ok');
  },
  aneurysma: function () {
    if (d.typ !== 'blut' || d.art !== 'sab') return notiz('Nur bei Subarachnoidalblutung durch ein Aneurysma.', 'info');
    if (d.coil) return notiz('Aneurysma ist bereits ausgeschaltet.', 'info');
    d.coil = true; notiz('Aneurysma ausgeschaltet (Coiling oder Clipping): Schutz vor der gefährlichen Nachblutung.', 'ok');
  },
  nimodipin: function () {
    if (d.typ !== 'blut' || d.art !== 'sab') return notiz('Nimodipin wird nach Subarachnoidalblutung gegeben, nicht hier.', 'info');
    if (d.nimo) return notiz('Nimodipin läuft bereits.', 'info');
    d.nimo = true; notiz('Nimodipin (Nimotop®) gegen Gefäßkrämpfe begonnen; dazu engmaschige neurologische Kontrolle bis etwa Tag 14.', 'ok');
  }
};
function massnahme(m) {
  $('thErkl').textContent = d ? THERAPIE[m] : 'Zuerst im Reiter „Krankheiten“ einen Verschluss oder eine Blutung auslösen.';
  if (!d) return;
  MASSNAHMEN[m]();
  if (schmal()) { var l = d.log[d.log.length - 1]; $('thErkl').textContent += ' ▸ ' + uhrText(l.t) + ': ' + l.text; }   /* Handy: der Verlauf steht in einem anderen Reiter */
}
/* Weg vom Zufluss bis zum Gerinnsel (Lyse gelb, Katheter grau) */
function wegZeigen() {
  if (d.weg) return;
  var W = wege(true), z = -1, best = Infinity, K = [], P = NETZ.pos, k;
  d.block.forEach(function (b) { for (var j = 0, N = NETZ.nach[b]; j < N.length; j += 3) if (!d.block.has(N[j]) && W.d[N[j]] < best) { best = W.d[N[j]]; z = N[j]; } });
  for (k = z; k >= 0; k = W.vor[k]) K.push(k);
  K.reverse();
  var pts = K.map(function (i) { return V(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); }); pts.push(d.p.clone());
  var L = [0], r = 0.8; for (k = 1; k < pts.length; k++) L.push(L[k - 1] + pts[k].distanceTo(pts[k - 1]));
  K.forEach(function (i) { r = Math.max(r, NETZ.r[i]); });
  d.weg = { pts: pts, L: L, r: Math.min(2.4, r * 1.2) };
  if (I.deckend > 0.5) deckendSetzen(0.45);
  var at = gefaesse.geometry.attributes.aWeg, kn = gefaesse.userData.knoten, S = new Set(K);
  for (k = 0; k < kn.length; k++) at.array[k] = S.has(kn[k]) ? 1 : 0;
  at.needsUpdate = true; stellen();
}
function wegPunkt(x) {
  var L = d.weg.L, s = Math.max(0, Math.min(1, x)) * L[L.length - 1], i = 1;
  while (i < L.length - 1 && L[i] < s) i++;
  return d.weg.pts[i - 1].clone().lerp(d.weg.pts[i], L[i] > L[i - 1] ? Math.min(1, (s - L[i - 1]) / (L[i] - L[i - 1])) : 0);
}
function therapieBild() {
  if (!d || d.typ !== 'isch') return;
  var g = Math.max((d.a.r[0] || 1) * 1.9, 1.2), k = 1, l = d.lyBild, t = d.teBild, x;
  U.uLyse.value = l && zeit.t >= l.t0 && zeit.t < l.t1 && !d.offen ? 1 : 0;
  if (l && zeit.t >= l.t0) { x = Math.min(1, (zeit.t - l.t0) / Math.max(1, l.t1 - l.t0)); k = l.voll ? 1 - 0.85 * x : 1 - 0.25 * x; }
  if (t && d.weg && d.weg.pts.length > 1) {
    if (!katheter) {
      katheter = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(d.weg.pts), Math.max(20, d.weg.pts.length * 2), d.weg.r, 8, false), std(0xDFE8EE, 0.3, { emissive: new THREE.Color(0x334455) }));
      root.add(katheter); stellen();
    }
    x = Math.min(1, (zeit.t - t.t0) / Math.max(1, t.t1 - t.t0));
    var vor = x < 0.6 ? x / 0.6 : 1 - (x - 0.6) / 0.4;   /* bis 60 % der Zeit vorschieben, dann mit dem Gerinnsel zurueck */
    if (x >= 0.6 && !d.offen) gerinnsel.position.copy(wegPunkt(vor));
    katheter.geometry.setDrawRange(0, Math.floor(katheter.geometry.index.count * Math.max(0, Math.min(1, vor)) / 6) * 6);
    katheter.visible = x < 1 && I.zerlegt < 0.02 && I.arterien;
  }
  gerinnsel.scale.setScalar(g * k);
}
function wegLoeschen() {
  U.uLyse.value = 0;
  if (katheter) { root.remove(katheter); katheter.geometry.dispose(); katheter.material.dispose(); katheter = null; }
  if (gefaesse) { var at = gefaesse.geometry.attributes.aWeg; at.array.fill(0); at.needsUpdate = true; }
}

/* =====================================================================
   9. Symptome (Vorfuehrung) und Aufgaben
   ===================================================================== */
function vorfuehren(s) {
  pkAus(); werkzeug(null); waehle(null); zuruecksetzen();
  if (I.zerlegt > 0.02) zerlegen(0);
  schnittAus();
  var k = s.kollat || 'gut'; if (I.kollat !== k) $('kollat').querySelector('[data-v="' + k + '"]').click();
  if (!I.arterien) { I.arterien = true; druck('art', true); }
  deckendSetzen(1); gehe(s.ansicht);
  var nr = META.arteries.findIndex(function (a) { return a.name === s.gefaess && a.side === s.seite; }), n = NETZ.off[nr + 1] - NETZ.off[nr];
  ausloesen('isch', NETZ.off[nr] + Math.round(s.anteil * (n - 1)));
  notiz('Vorführung „' + s.titel + '“: Das Programm hat den Verschluss gesetzt. Der Zeitraffer läuft bis 3 Stunden.', 'info');
  $('tempo').querySelector('[data-v="10"]').click(); zeit.bis = 180; laufen(true);
  $('symKarte').hidden = false; $('symTitel').textContent = s.titel; $('symWas').textContent = s.was; $('symWo').textContent = s.wo;
  $('symGef').textContent = s.gefaess + (s.seite === 'M' ? '' : ' (' + SEITE[s.seite] + ')') + ': ' + s.warum;
}
function pruefWerte() {
  var b = betroffen(), F = new Set(b.felder.map(function (x) { return x.name + '|' + x.s; })), K = new Set(b.kerne.map(function (x) { return x.key + '|' + x.s; }));
  return { typ: d.typ, art: d.a, side: d.seite, blut: d.art, hat: function (n, s) { return F.has(n + '|' + s); }, innen: function (n, s) { return K.has(n + '|' + s); },
    gebiet: function (t, s) { return Array.from(d.isch).some(function (i) { var a = META.arteries[i]; return a.terr === t && (a.side === s || a.side === 'M'); }); } };
}
function pruefen() {
  var e = !aufgabe ? { ok: false, text: 'Wähle zuerst eine Aufgabe.' } : d ? aufgabe.check(pruefWerte()) : { ok: false, text: 'Löse zuerst im Reiter „Krankheiten“ einen Verschluss oder eine Blutung aus.' };
  ['aufgErg', 'aufgErg2'].forEach(function (id) { var n = $(id); n.textContent = (e.ok ? 'Richtig. ' : 'Noch nicht. ') + e.text; n.className = 'erg ' + (e.ok ? 'ok' : 'bad'); n.hidden = false; });
}
function bannerZeigen() { $('aufgabeAktiv').hidden = !aufgabe; if (aufgabe) $('aufgBanner').textContent = aufgabe.titel + ': ' + aufgabe.auftrag; }
function einer(box, b) { Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }

/* =====================================================================
   9b. Parkinson im 3D-Gehirn (Reiter "Krankheiten"): Blick von innen auf die rechte Haelfte, Substantia nigra und Striatum, dazwischen der Weg
   (nigrostriatale Bahn) mit Dopamin. Der Regler laesst Zellen untergehen: Die Substantia nigra wird blasser, die Fasern erloeschen nacheinander, zuerst
   die zum hinteren Putamen. Ein Schlaganfall wird gemerkt (neMerken, Abschnitt 13b) und ist beim Zurueckschalten wieder da. Texte freigegeben:
   docs/freigaben/parkinson-3d-texte.md. Knopf "Parkinson-Ansicht öffnen": #gehirn/parkinson, der Wert geht mit (Kern.Szenarien.wahl.parkinson).
   Three.js-Objekte entstehen erst beim ersten Aufruf; kein Zufall, die Punkte folgen der Uhr der Stroemung.
   ===================================================================== */
var PK_KERN = { Substantia_nigra: 'nigra', Putamen: 'putamen', Nucleus_caudatus: 'caudatus' };
/* Enden der Fasern rechts (mm, x rechts, y vorn, z oben; links gespiegelt), in der Reihenfolge, in der sie erloeschen: hinteres Putamen, vorderes Putamen, Nucleus caudatus */
var PK_ZIELE = [[25.5, -2, 1], [26, 1, 5], [25, 3, -2], [26, 5, 8], [25.5, 7, 2], [24.5, 10, 9], [25, 12, -2], [25, 15, 5], [24, 19, 8], [24, 21, 0], [12, 16, 14], [13, 21, 10], [13, 24, 2], [13, 28, 6]];
var PK_N = PK_ZIELE.length, PK_TEILE = 48;                 /* Fasern je Seite, Abschnitte je Faser */
var PK_EXT = [9.4, 7.4], PK_MITTE = [12, 7, 1], PK_BLICK = [-PI / 2 - 0.1, 1.42], PK_DECKEND = 0.15;   /* Ausschnitt (cm), Blickpunkt (mm), Richtung, Hirnoberflaeche */
var PK_RAND = 0.4 / 127;                                   /* Rand 0,4 mm; die Normalen sind ganze Zahlen bis 127 */
/* Zellen -> Dopamin und die Worte dazu wie in parkinson.js (KOP, nigraWort, dopaWort): bei Aenderungen beide anpassen */
var PK_KOP = [[0, 3], [20, 24], [35, 46], [50, 70], [70, 88], [100, 100]];
function pkDopa(n) { for (var i = 1; i < PK_KOP.length; i++) if (n <= PK_KOP[i][0]) { var a = PK_KOP[i - 1], b = PK_KOP[i]; return (a[1] + (b[1] - a[1]) * (n - a[0]) / (b[0] - a[0])) / 100; } return 1; }
function pkNigraWort(n) { return n >= 95 ? 'vollständig' : n >= 75 ? 'etwas weniger' : n >= 55 ? 'deutlich weniger' : n >= 25 ? 'stark geschrumpft' : n > 0 ? 'nur noch Reste' : 'keine Zellen mehr'; }
function pkDopaWort(x) { return x >= 0.86 ? 'normal' : x >= 0.66 ? 'etwas zu wenig' : x >= 0.4 ? 'zu wenig' : x >= 0.15 ? 'sehr wenig' : 'fast keines'; }
var PK_TEXT = {
  gesund: ['Gesund:', ' Alle Nervenzellen der Substantia nigra arbeiten. Sie schicken gleichmäßig Dopamin ins Striatum.'],
  ausgleich: ['', 'Nervenzellen gehen unter. Mit ihnen verschwindet der dunkle Farbstoff Neuromelanin, die Substantia nigra wird blasser. Die übrigen Zellen gleichen den Verlust noch aus.'],
  mangel: ['', 'Der Ausgleich reicht nicht mehr: Im Striatum fehlt Dopamin, zuerst im hinteren Putamen. Bewegungen werden langsamer und kleiner (Bradykinese), die Muskeln steif (Rigor), oft zittert eine Hand in Ruhe (Ruhetremor).']
};
var pk = null;                                             /* { n: Zellen in %, lauf: Stand von "Verlauf abspielen" oder null, merk: Stand des Gehirns davor }; null = Schlaganfall */
var PK = null, pkNeu = false, pkM = new THREE.Matrix4();
function pkBauen() {
  if (PK) return;
  var leucht = Kern.srgb(0xFFD45E), dunkel = Kern.srgb(0x3B2118);
  PK = { seite: {}, fasern: [], kern: [], leucht: leucht, grau: Kern.srgb(0x7F8B91), dunkel: dunkel, blass: Kern.srgb(0xD9CDC1).multiplyScalar(HELL), rand: null, punkte: null };
  PK.rand = new THREE.MeshBasicMaterial({ color: Kern.srgb(0xE8DCCB), side: THREE.BackSide, transparent: true, clippingPlanes: [] });
  KERNE.forEach(function (K) { if (PK_KERN[K.id]) PK.kern.push({ K: K, farbe: K.netz.material.color.clone() }); });
  ['R', 'L'].forEach(function (s) {
    var v = s === 'R' ? 1 : -1, g = PK.seite[s] = new THREE.Group(); root.add(g);
    /* heller Rand: dasselbe Netz, entlang der Normalen etwas groesser, nur Rueckseiten */
    PK.kern.forEach(function (x) {
      if (x.K.id !== 'Substantia_nigra' || x.K.seite !== s) return;
      var q = x.K.netz.geometry, p = q.attributes.position, n = q.attributes.normal, pos = new Float32Array(p.count * 3), i;
      for (i = 0; i < p.count; i++) { pos[i * 3] = p.getX(i) + n.getX(i) * PK_RAND; pos[i * 3 + 1] = p.getY(i) + n.getY(i) * PK_RAND; pos[i * 3 + 2] = p.getZ(i) + n.getZ(i) * PK_RAND; }
      var h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(pos, 3)); h.setIndex(q.index.clone());
      var r = new THREE.Mesh(h, PK.rand); r.renderOrder = 3; g.add(r);
    });
    PK_ZIELE.forEach(function (z, nr) {
      var j = nr * 5 % PK_N / (PK_N - 1) - 0.5, f = z[0] < 20 ? 0.75 : 1;   /* Fasern leicht aufgefaechert, zum Nucleus caudatus steiler */
      var c = new THREE.CatmullRomCurve3([V(v * (6.6 + j * 3.4), -7.5 + j * 0.8, -7.9), V(v * (9 + j * 1.6) * f, -4 + j, -4.6 - j), V(v * (14.5 + j * 1.4) * f, 1 + z[1] * 0.16, -1.6 + z[2] * 0.22), V(v * z[0], z[1], z[2])]);
      var m = std(leucht, 0.5, { transparent: true }), h = new THREE.MeshBasicMaterial({ color: leucht, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, clippingPlanes: [] });
      var a = new THREE.Mesh(new THREE.TubeGeometry(c, PK_TEILE, 0.3, 6), m), b = new THREE.Mesh(new THREE.TubeGeometry(c, PK_TEILE, 0.85, 8), h);
      a.renderOrder = 6; b.renderOrder = 5; g.add(a); g.add(b);
      PK.fasern.push({ seite: s, nr: nr, m: m, h: h, schein: b, pts: c.getSpacedPoints(PK_TEILE), k: 1 });
    });
  });
  var pm = std(0xF0801A, 0.35, { transparent: true }); pm.emissive = Kern.srgb(0xF0801A).multiplyScalar(0.45);
  PK.punkte = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), pm, 2 * PK_N * 8); PK.punkte.frustumCulled = false; PK.punkte.count = 0; PK.punkte.renderOrder = 7; root.add(PK.punkte);
}
/* Sichtbarkeit und Schnitt, aus stellen() */
function pkStellen(ganz, E) {
  var an = !!pk && ganz && (I.deckend < 0.999 || I.schnitt !== 'aus');
  PK.seite.L.visible = an && I.L; PK.seite.R.visible = an && I.R; PK.punkte.visible = an;
  ebenen(PK.rand, E); ebenen(PK.punkte.material, E); PK.fasern.forEach(function (F) { ebenen(F.m, E); ebenen(F.h, E); });
  pkNeu = true;
}
/* Putamen und Nucleus caudatus durchscheinend (der Weg endet in ihnen), Substantia nigra in ihrer Farbe; an = false: wie im uebrigen Modell */
function pkKerne(an) {
  PK.kern.forEach(function (x) {
    var m = x.K.netz.material, nigra = x.K.id === 'Substantia_nigra', g = an && !nigra;
    glas(m, an); m.opacity = g ? 0.42 : 1; m.depthWrite = !g; x.K.netz.renderOrder = an && nigra ? 4 : 0;   /* nach der Hirnoberflaeche gezeichnet: kein Schleier darueber */
    if (!an) m.color.copy(x.farbe);
  });
}
/* Zellen in der Substantia nigra (0..100): Farbe, Fasern, Worte */
function pkWert(n) {
  if (!pk) return;
  pk.n = n = Math.max(0, Math.min(100, Math.round(n)));
  PK.kern.forEach(function (x) { if (x.K.id === 'Substantia_nigra') x.K.netz.material.color.copy(PK.dunkel).lerp(PK.blass, Math.pow(1 - n / 100, 1.4)); });
  PK.fasern.forEach(function (F) {
    var k = F.k = Math.max(0, Math.min(1, n / 100 * PK_N - (PK_N - 1 - F.nr)));
    F.m.color.copy(PK.grau).lerp(PK.leucht, k); F.m.emissive.copy(PK.leucht).multiplyScalar(0.55 * k); F.m.opacity = 0.35 + 0.65 * k; F.h.opacity = 0.16 * k; F.schein.visible = k > 0.01;
  });
  var t = PK_TEXT[n >= 95 ? 'gesund' : n >= 50 ? 'ausgleich' : 'mangel'], x = $('pkText'), w = pkNigraWort(n), r = $('pkRegler');
  if (x.textContent !== t[0] + t[1]) { leeren(x); if (t[0]) x.appendChild(el('b', null, t[0])); x.appendChild(document.createTextNode(t[1])); }
  $('pkNigra').textContent = w; $('pkDopamin').textContent = pkDopaWort(pkDopa(n)); r.value = String(n); r.setAttribute('aria-valuetext', w);
  pkNeu = true;
}
/* Dopamin: Je lebender Faser wandern Punkte zum Striatum. Zusammen sind es so viele, wie dort Dopamin ankommt; die uebrigen Fasern tragen also mehr (Ausgleich) */
function pkBild() {
  if (!pk || !PK.punkte.visible || !(spielt || pkNeu)) return;
  pkNeu = false;
  var z = 0, je = pk.n > 0 ? Math.max(1, Math.min(8, Math.round(3 * pkDopa(pk.n) / (pk.n / 100)))) : 0;
  PK.fasern.forEach(function (F) {
    if (F.k < 0.5 || !I[F.seite]) return;
    for (var j = 0; j < je; j++) {
      var p = uhr * 0.2 + j / je + F.nr * 0.382; p -= Math.floor(p);
      var x = p * PK_TEILE, a = Math.min(PK_TEILE - 1, Math.floor(x)), f = x - a, A = F.pts[a], B = F.pts[a + 1], g = Math.max(0.01, 0.7 * Math.min(1, p / 0.06, (1 - p) / 0.08));
      pkM.makeScale(g, g, g); pkM.setPosition(A.x + (B.x - A.x) * f, A.y + (B.y - A.y) * f, A.z + (B.z - A.z) * f);
      PK.punkte.setMatrixAt(z++, pkM);
    }
  });
  PK.punkte.count = z; PK.punkte.instanceMatrix.needsUpdate = true;
}
function pkNamen(an) {
  if (!an) { Object.keys(ANKER).forEach(function (id) { if (id.indexOf('pk_') === 0) delete ANKER[id]; }); return; }
  Object.keys(PK_KERN).forEach(function (id) { ANKER['pk_' + PK_KERN[id]] = { art: 'innen', k: ANKER['i_' + id].k }; });
  ANKER.pk_weg = { art: 'innen', k: PK.fasern.filter(function (F) { return F.nr === 11; }).map(function (F) { var p = F.pts[Math.round(PK_TEILE * 0.45)].clone().applyMatrix4(root.matrixWorld); return { p: p, n: null, s: F.seite, m: p }; }) };
  if (LAB.pk_weg) return;
  [['pk_nigra', 'Substantia nigra', 'schwarze Substanz'], ['pk_weg', 'Weg zum Striatum', ''], ['pk_putamen', 'Putamen', ''], ['pk_caudatus', 'Nucleus caudatus', 'Schweifkern']].forEach(function (x) { LAB[x[0]] = Kern.beschriftung(labelBox, leaderSvg, x[1], x[2]); LAB[x[0]].h = true; });
}
/* Reiter "Krankheiten": Bereich des gewaehlten Krankheitsbilds */
function pkLeiste(an) {
  einer($('krankheit'), $('krankheit').querySelector('[data-v="' + (an ? 'parkinson' : 'schlaganfall') + '"]'));
  $('saBlock').hidden = an; $('pkBlock').hidden = !an;
  var r = $('rail'); r.scrollTop = 0;
  if (an && schmal() && !$('tabSA').hidden) r.scrollTop = $('pkBlock').getBoundingClientRect().top - $('reiter').getBoundingClientRect().bottom - 8;   /* Handy: der Regler ist gleich zu sehen */
}
/* Blick von innen auf die rechte Haelfte; sofort: ohne Fahrt (Rueckkehr aus der Parkinson-Ansicht) */
function pkAnsicht(sofort) {
  var w = window.innerWidth, h = window.innerHeight, dth = PK_BLICK[0] - view.theta; dth -= Math.round(dth / (2 * PI)) * 2 * PI;
  schnittAus(); if (I.zerlegt > 0.02) zerlegen(0);
  I.innen = false; druck('innen', false); I.arterien = false; druck('art', false); deckendSetzen(PK_DECKEND);
  haelfte('L', false); haelfte('R', true); halbAuto = true; stromNeu = true; ausschnitt(null); stellen();
  ext = PK_EXT; fitDist = abstandFuer(ext, bereich(w, h), camera.fov, h);
  var z = { theta: view.theta + dth, phi: PK_BLICK[1], dist: fitDist, target: V(PK_MITTE[0], PK_MITTE[1], PK_MITTE[2]).applyMatrix4(root.matrixWorld) };
  if (sofort) { orbit.anim = null; view.theta = z.theta; view.phi = z.phi; view.dist = z.dist; view.target.copy(z.target); } else orbit.anim = Kern.fahrt(view, z, sparsam ? 1 : 900);
}
/* Wer am Regler zieht, soll die Wirkung sehen: Hirnoberflaeche wieder durchscheinend (z. B. nach der Auswahl eines Rindenfelds) */
function pkSichtbar() { if (I.deckend > 0.5 && I.schnitt === 'aus') { deckendSetzen(PK_DECKEND); stellen(); } }
/* merk: Stand aus neMerken (Rueckkehr aus der Parkinson-Ansicht), sonst wird er hier gemerkt */
function pkAn(n, merk) {
  if (fz || abgebaut || !META) return;
  if (pk) { pkAnsicht(); return; }
  var zurueck = umg.von === 'parkinson' && !bereit;
  if (!merk) {
    laufen(false); werkzeug(null); waehle(null);
    var a = orbit.anim ? orbit.anim.t : view;
    merk = neMerken(); merk.blick = { theta: a.theta, phi: a.phi, zoom: fitDist ? a.dist / fitDist : 1, ziel: a.target.toArray(), L: I.L, R: I.R, halb: halbAuto, aktiv: aktiv };
    if (d) zuruecksetzen();
  }
  if (I.farbe !== 'natur') $('farbe').querySelector('[data-v="natur"]').click();
  pkBauen(); pk = { n: 100, lauf: null, merk: merk };
  pkKerne(true); pkNamen(true); pkLeiste(true); pkWert(n); pkAnsicht(zurueck);
}
/* zurueck zum Schlaganfall: Ansicht und Ereignis wie vorher */
function pkAus() {
  if (!pk) return;
  var m = pk.merk, b = m.blick, w = window.innerWidth, h = window.innerHeight;
  pkStopp(); waehle(null); pk = null; pkKerne(false); pkNamen(false); pkLeiste(false);
  schnittAus(); if (I.zerlegt > 0.02) zerlegen(0);
  haelfte('L', b.L); haelfte('R', b.R); halbAuto = b.halb;
  var dth = b.theta - view.theta; dth -= Math.round(dth / (2 * PI)) * 2 * PI;
  ext = EXT; fitDist = abstandFuer(ext, bereich(w, h), camera.fov, h); ausschnitt(b.aktiv);
  orbit.anim = Kern.fahrt(view, { theta: view.theta + dth, phi: b.phi, dist: fitDist * b.zoom, target: V(b.ziel[0], b.ziel[1], b.ziel[2]) }, sparsam ? 1 : 900);
  neWiederherstellen(m);
}
/* "Verlauf abspielen" wie in der Parkinson-Ansicht: von vollstaendig bis auf Reste, 5 % je Sekunde */
function pkStopp() { if (pk) pk.lauf = null; $('pkVerlauf').textContent = 'Verlauf abspielen'; druck('pkVerlauf', false); }
function pkVerlauf() { if (!pk) return; if (pk.lauf !== null) { pkStopp(); return; } pkSichtbar(); pkWert(100); pk.lauf = 100; $('pkVerlauf').textContent = 'Anhalten'; druck('pkVerlauf', true); }
function pkVerlaufSchritt(dt) { pk.lauf -= dt * 5; var n = Math.max(8, Math.round(pk.lauf)); if (n !== pk.n) pkWert(n); if (n <= 8) pkStopp(); }
function pkOeffnen() {
  if (!pk || fz || abgebaut || neWartet || !App.ready) return;
  pkStopp(); neMerker = pk.merk; Kern.Szenarien.wahl.parkinson = { n: pk.n };
  location.hash = Kern.organAdresse('parkinson');
}
function pkStand() { return pk ? { n: pk.n, dopamin: pkDopa(pk.n), nigra: pkNigraWort(pk.n), wort: pkDopaWort(pkDopa(pk.n)), fasern: PK.fasern.filter(function (F) { return F.seite === 'R' && F.k >= 0.5; }).length, punkte: PK.punkte.count, laeuft: pk.lauf !== null } : null; }
$('krankheit').querySelector('[data-v="parkinson"]').onclick = function () { if (!fz && !neWartet && App.ready) pkAn(pk ? pk.n : 100); };
$('krankheit').querySelector('[data-v="schlaganfall"]').onclick = function () { if (!fz && App.ready) pkAus(); };

/* =====================================================================
   10. Auswahl: Antippen, Infokarte, Liste der Strukturen
   ===================================================================== */
function waehle(w, zeilen, titel) {
  wahl = w;
  $('info').classList.toggle('show', !!(w || zeilen));
  $('iOpen').style.display = w && w.art === 'feld' && w.w === NE_FELD ? '' : 'none';
  if (w || zeilen) {
    $('iDe').textContent = titel; leeren($('iZeilen'));
    zeilen.forEach(function (z) { if (!z[1]) return; var p = el('p'); p.appendChild(el('b', null, z[0] + ': ')); p.appendChild(document.createTextNode(z[1])); $('iZeilen').appendChild(p); });
    $('info').scrollTop = 0;
  }
  if (META) {
    faerben(); arterieFaerben();
    KERNE.forEach(function (K) { K.netz.material.emissive.setHex(w && w.art === 'innen' && w.w === K.id ? 0x7A4A08 : 0); });
  }
  Array.prototype.forEach.call(document.querySelectorAll('#tabStrukturen .row'), function (r) { r.classList.toggle('sel', !!w && r.dataset.art === w.art && r.dataset.w === w.w); });
  lv++;
}
function arterieKarte(a, mitSeite) { waehle({ art: 'arterie', w: a.name, seite: mitSeite ? a.side : null }, [['Gehört zu', a.group], ['Versorgt', (VERSORGT[a.terr] || {}).versorgt || '–']], mitSeite ? nameVon(a) : a.name); }
function innenKarte(id) { var q = INNEN_INFO[id] || {}; waehle({ art: 'innen', w: id, seite: null }, [['Aufgabe', q.aufgabe], ['Bei Schädigung', q.ausfall], ['Blutversorgung', q.gefaess]], (INNEN[id] || {}).name || id); }
function feldKarte(n, seite, teil, arterie) {
  var q = AREALE[n] || {}, z = [];
  if (teil) z.push(['Teil des Modells', TEILE[teil] + ' (' + SEITE[seite] + ')']);
  z.push(['Lage', q.lage], ['Aufgabe', q.aufgabe], ['Bei Schädigung', q.ausfall]);
  if (arterie) z.push(['Blutversorgung', arterie.name + ' – ' + arterie.group]);
  waehle({ art: 'feld', w: n, seite: seite }, z, n);
}
var strahl = new THREE.Raycaster(), ndc = new THREE.Vector2();
function strahlAn(cx, cy) { var r = canvas.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2); strahl.setFromCamera(ndc, camera); }
function trefferAn(cx, cy) {
  strahlAn(cx, cy);
  var liste = []; TEIL.forEach(function (T) { if (T.netz.visible) liste.push(T.netz); }); KERNE.forEach(function (K) { if (K.netz.visible) liste.push(K.netz); }); if (gefaesse.visible) liste.push(gefaesse);
  var alle = strahl.intersectObjects(liste, false).filter(function (t) {
    if (I.schnitt !== 'aus' && ebene.distanceToPoint(t.point) < -0.2 * SK) return false;
    if (t.object !== gefaesse) return true;
    var s = arterieBei(t).side; return !(s === 'L' && !I.L || s === 'R' && !I.R);
  });
  return pk && I.deckend < 0.999 && alle.filter(function (t) { return PK_KERN[t.object.userData.innen]; })[0] || alle[0] || null;   /* Parkinson: Substantia nigra und Striatum durch die Hirnoberflaeche hindurch antippen */
}
function arterieBei(t) { return META.arteries[NETZ.zu[gefaesse.userData.knoten[t.face.a]]]; }
/* Knoten des Gefaessnetzes nahe am Bildschirmpunkt (auch duenne Aeste lassen sich mit dem Finger treffen) */
function knotenAn(cx, cy) {
  strahlAn(cx, cy); root.updateMatrixWorld(true);
  var inv = root.matrixWorld.clone().invert(), o = strahl.ray.origin.clone().applyMatrix4(inv), r = strahl.ray.direction.clone().transformDirection(inv), nah = camera.position.distanceTo(view.target) / SK * 0.013, P = NETZ.pos, best = 1e9, k = -1, v = V(0, 0, 0);
  for (var i = 0; i < NETZ.n; i++) {
    var a = META.arteries[NETZ.zu[i]]; if (a.side === 'L' && !I.L || a.side === 'R' && !I.R) continue;
    var x = P[i * 3] - o.x, y = P[i * 3 + 1] - o.y, z = P[i * 3 + 2] - o.z, s = x * r.x + y * r.y + z * r.z; if (s <= 0) continue;
    var q = x * x + y * y + z * z - s * s, w = (a.r[0] || 0.5) + nah; if (q > w * w) continue;
    if (I.schnitt !== 'aus' && ebene.distanceToPoint(v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(root.matrixWorld)) < 0) continue;
    var g = Math.sqrt(q) / w + s / 150; if (g < best) { best = g; k = i; }
  }
  return k;
}
function canvasKlick(e) {
  if (orbit.dragged || !bereit) return;
  if (I.werkzeug) {
    var k = knotenAn(e.clientX, e.clientY);
    if (k < 0) { hinweis('Kein Gefäß getroffen. Tippe genau auf eine Arterie; näher heranzoomen hilft.'); return; }
    var typ = I.werkzeug; werkzeug(null); ausloesen(typ, k); return;
  }
  var t = trefferAn(e.clientX, e.clientY);
  if (!t) { waehle(null); return; }
  if (t.object === gefaesse) { arterieKarte(arterieBei(t), true); return; }
  if (t.object.userData.innen) { innenKarte(t.object.userData.innen); return; }
  var T = t.object.userData.stueck, i = t.face.a;
  if (T.art[i] & 1) waehle(null, [['Teil des Modells', TEILE[T.teil] + ' (' + SEITE[T.seite] + ')'], ['Schnittfläche', 'Graue Substanz (Rinde, Kerne) und weiße Substanz (Mark, Bahnen) im Anschnitt.']], 'Schnittfläche');
  else feldKarte(META.areas[T.feld[i]], T.seite, T.teil, META.arteries[T.terr[i]]);
  if (I.zerlegt >= 0.05) { var z0 = T.zurueck; bewege('teil', 600, function (s) { T.zurueck = z0 * (1 - s); }); }   /* Puzzle: das Teil kehrt an seinen Platz zurueck */
}
/* Liste: Rindenfelder, innere Strukturen, Arterien; Antippen zeigt Karte, hebt hervor und dreht das Modell */
function strukturenListe() {
  var box = $('tabStrukturen'), A = META.arteries;
  leeren(box); box.appendChild(el('p', 'dis-intro', 'Eine Struktur antippen: Sie leuchtet im Modell, die Ansicht dreht sich dorthin und die Karte erklärt sie.'));
  function gruppe(titel, offen) { var g = el('details', 'grp'); g.open = !!offen; g.appendChild(el('summary', null, titel)); box.appendChild(g); return g; }
  function zeile(g, art, w, de, lat, farbe, tu) {
    var r = el('div', 'row'), s = el('span', 'sw'), n = el('span', 'nm'); r.tabIndex = 0; r.setAttribute('role', 'button'); r.dataset.art = art; r.dataset.w = w;
    s.style.background = 'rgb(' + farbe.map(Math.round).join(',') + ')'; n.appendChild(el('b', null, de)); if (lat) n.appendChild(el('i', null, lat));
    r.appendChild(s); r.appendChild(n); g.appendChild(r);
    r.addEventListener('click', tu); r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tu(); } });
  }
  var g = gruppe('Rindenfelder und Hirnabschnitte', true);
  META.areas.forEach(function (n, i) { if (AREALE[n]) zeile(g, 'feld', n, n, '', FELDF[i], function () { feldKarte(n, null); zeigen('feld', n); }); });
  g = gruppe('Innere Strukturen');
  Object.keys(INNEN).forEach(function (id) { var q = INNEN[id].name.split(' ('); zeile(g, 'innen', id, q[0], (q[1] || '').replace(')', ''), INNEN[id].col, function () { innenKarte(id); zeigen('innen', id); }); });
  g = gruppe('Arterien');
  var da = new Set();
  A.forEach(function (a) { if (da.has(a.name)) return; da.add(a.name); zeile(g, 'arterie', a.name, a.name, a.group === a.name ? '' : a.group, GEBIET[a.terr] || [180, 180, 180], function () { arterieKarte(a, false); zeigen('arterie', a.name); }); });
}
/* Dreht das Modell so, dass die Struktur zu sehen ist: aus sechs Richtungen die mit den meisten freien Stellen (geprueft an der leichten Oberflaeche) */
var RICHTUNG = { aussen: [1, 0.1, 0], innen: [-1, 0.05, 0], unten: [0, -0.93, 0.37], oben: [0, 1, -0.1], vorn: [0, 0, 1], hinten: [0, 0.2, -1] }, halbAuto = false;
function zeigen(art, w) {
  if (halbAuto) { haelfte('L', true); haelfte('R', true); halbAuto = false; }
  schnittAus(); if (I.zerlegt > 0.02) zerlegen(0);
  if (art === 'innen') { if (!I.innen) { I.innen = true; druck('innen', true); } if (I.deckend > 0.4) deckendSetzen(0.3); stellen(); return; }
  if (art === 'arterie' && !I.arterien) { I.arterien = true; druck('art', true); }
  if (!d) deckendSetzen(1);
  var pt = { L: [], R: [] }, s;
  if (art === 'feld') { var nr = META.areas.indexOf(w); TEIL.forEach(function (T) { var p = T.geo.attributes.position.array; for (var j = 0; j < T.n; j++) if (T.feld[j] === nr && !(T.art[j] & 3) && T.tiefe[j] < 90) pt[T.seite].push([p[j * 3], p[j * 3 + 1], p[j * 3 + 2]]); }); }
  else META.arteries.forEach(function (a) { if (a.name === w) (a.side === 'R' ? pt.R : pt.L).push.apply(pt[a.side === 'R' ? 'R' : 'L'], a.pts); });
  s = view.theta - Math.round(view.theta / (2 * PI)) * 2 * PI > 0 ? 'L' : 'R'; if (!pt[s].length) s = s === 'L' ? 'R' : 'L';
  var P = pt[s], k = s === 'L' ? 1 : -1, best = -9, beste = 'aussen', q = V(0, 0, 0), r = V(0, 0, 0); if (!P.length) { stellen(); return; }
  Object.keys(RICHTUNG).forEach(function (n) {
    var R = RICHTUNG[n], frei_ = n === 'aussen' ? 1.5 : n === 'innen' ? -1 : 0; r.set(R[0] * k, R[1], R[2]).normalize();
    for (var i = 0; i < 6; i++) { q.fromArray(P[Math.floor((i + 0.5) * P.length / 6)]).applyMatrix4(root.matrixWorld); if (freiVon(q, r, art === 'arterie' ? 0.35 : 0.2, n === 'innen' ? s : null)) frei_++; }
    if (frei_ > best) { best = frei_; beste = n; }
  });
  var frei0 = best - (beste === 'aussen' ? 1.5 : beste === 'innen' ? -1 : 0);
  if (frei0 < 0.5) { beste = 'aussen'; deckendSetzen(0.4); }
  if (beste === 'innen') { haelfte(s === 'L' ? 'R' : 'L', false); halbAuto = true; }
  stellen();
  var z = RICHTUNG[beste], th = Math.atan2(z[0] * k, z[2]), ph = Math.acos(z[1] / Math.hypot(z[0], z[1], z[2]));
  fahre(beste === 'oben' ? PI : th, Math.max(0.12, ph)); ausschnitt(null);
}
/* Liegt vom Punkt p (Welt) in Richtung r nichts von der Hirnoberflaeche davor? nurSeite: die andere Haelfte zaehlt nicht */
function freiVon(p, r, luft, nurSeite, weite) {
  leichtNetz.visible = true; strahl.set(p.clone().addScaledVector(r, luft), r); strahl.far = weite || Infinity; strahl.near = 0;
  leichtNetz.material.side = THREE.DoubleSide;
  var t = strahl.intersectObject(leichtNetz, false); leichtNetz.visible = false; strahl.far = Infinity;
  return !t.some(function (x) { return !nurSeite || (nurSeite === 'L' ? x.point.x > 0.1 : x.point.x < -0.1); });
}

/* =====================================================================
   11. Kamera, freier Bildbereich
   ===================================================================== */
var view = { theta: VON_RECHTS, phi: SEITLICH, dist: 40, target: V(ZIEL[0], ZIEL[1], ZIEL[2]) }, fitDist = 0;
/* Verschieben: zwei Finger gemeinsam oder rechte Maustaste (vor Kern.orbit angemeldet, damit die rechte Taste nicht dreht) */
var finger = new Map(), mitte = null;
function schieben(dx, dy) {
  var f = 2 * camera.position.distanceTo(view.target) * Math.tan(camera.fov * PI / 360) / window.innerHeight, a = V(0, 0, 0).setFromMatrixColumn(camera.matrixWorld, 0), b = V(0, 0, 0).setFromMatrixColumn(camera.matrixWorld, 1);
  view.target.addScaledVector(a, -dx * f).addScaledVector(b, dy * f); if (view.target.length() > 12) view.target.setLength(12);
}
function zeigerAb(e) { if (e.button === 2) { mitte = { x: e.clientX, y: e.clientY, maus: true }; canvas.setPointerCapture(e.pointerId); e.stopImmediatePropagation(); return; } finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (mitte && !mitte.maus) mitte = null; }
function zeigerZug(e) {
  if (mitte && mitte.maus) { schieben(e.clientX - mitte.x, e.clientY - mitte.y); mitte.x = e.clientX; mitte.y = e.clientY; orbit.anim = null; e.stopImmediatePropagation(); return; }
  if (!finger.has(e.pointerId)) return;
  finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (finger.size !== 2) return;
  var p = Array.from(finger.values()), x = (p[0].x + p[1].x) / 2, y = (p[0].y + p[1].y) / 2;
  if (mitte) schieben(x - mitte.x, y - mitte.y); mitte = { x: x, y: y };
}
function zeigerAuf(e) { finger.delete(e.pointerId); mitte = null; }
function keinMenue(e) { e.preventDefault(); }
var ZEIGER = [['pointerdown', zeigerAb], ['pointermove', zeigerZug], ['pointerup', zeigerAuf], ['pointercancel', zeigerAuf], ['contextmenu', keinMenue]];
ZEIGER.forEach(function (z) { canvas.addEventListener(z[0], z[1]); });
var orbit = Kern.orbit(canvas, view, { minDist: 6, maxDist: 110 });
var ext = EXT;                                             /* gezeigter Ausschnitt (cm): ganzes Gehirn oder PK_EXT (Abschnitt 9b) */
function bereich(w, h) { var t = $('tools').getBoundingClientRect(); return bereichFuer(w, h, t.top, t.bottom, !!d); }
function fahre(theta, phi) {
  var dt = theta - view.theta; dt -= Math.round(dt / (2 * PI)) * 2 * PI;
  ext = EXT; fitDist = abstandFuer(EXT, bereich(window.innerWidth, window.innerHeight), camera.fov, window.innerHeight);
  orbit.anim = Kern.fahrt(view, { theta: view.theta + dt, phi: phi, dist: fitDist, target: V(ZIEL[0], ZIEL[1], ZIEL[2]) }, sparsam ? 1 : 700);
}
/* Ansichten: [theta, phi, linke Haelfte, rechte Haelfte] */
var ANSICHT = { rechts: [VON_RECHTS, SEITLICH, true, true], links: [-VON_RECHTS, SEITLICH, true, true], vorn: [0, PI / 2.1, true, true], oben: [PI, 0.14, true, true], unten: [0, PI - 0.38, true, true],
  'innen-links': [VON_RECHTS, PI / 2.1, true, false], 'innen-rechts': [-VON_RECHTS, PI / 2.1, false, true] };
var SCHNITT_BLICK = { horizontal: [PI, 0.3], frontal: [0.35, 1.35], sagittal: [-PI / 2 + 0.25, 1.4] };
var aktiv = 'rechts';
function ausschnitt(name) { aktiv = name; ['rechts', 'links', 'vorn', 'oben', 'unten', 'innen'].forEach(function (n) { $('cam' + n).classList.toggle('on', !!name && name.indexOf(n) === 0); }); }
function gehe(name) {
  var a = ANSICHT[name]; halbAuto = false;
  haelfte('L', a[2]); haelfte('R', a[3]); fahre(a[0], a[1]); ausschnitt(name); stellen();
}
['rechts', 'links', 'vorn', 'oben', 'unten'].forEach(function (n) { $('cam' + n).onclick = function () { gehe(n); }; });
$('caminnen').onclick = function () { gehe('innen-rechts'); };
/* Handy: der Befund steht in der Leiste, am Rechner rechts als eigene Tafel */
function platz() {
  var s = schmal(), b = $('befund'), ziel = s ? $('tabBefund') : umg.bereich;
  if (b.parentNode !== ziel) ziel.appendChild(b);
  $('reiter').querySelector('[data-tab="tabBefund"]').hidden = !s;
  if (!s && !$('tabBefund').hidden) reiter('tabSA');
  $('zeit').hidden = !(s && d); labelBox.classList.toggle('kurz', !!d);
  groesse(window.innerWidth, window.innerHeight, true);
}
function wzMessen() { if (schmal()) document.body.style.setProperty('--wz', Math.ceil($('tools').getBoundingClientRect().height) + 'px'); else wzLoeschen(); }
function wzLoeschen() { document.body.style.removeProperty('--wz'); if (!document.body.getAttribute('style')) document.body.removeAttribute('style'); }
var wzBeob = window.ResizeObserver ? new ResizeObserver(wzMessen) : null; if (wzBeob) wzBeob.observe($('tools'));
function groesse(w, h, nurBereich) {
  if (!nurBereich) { platz(); return; }
  var r = bereich(w, h), x = abstandFuer(ext, r, camera.fov, h);
  camera.setViewOffset(w, h, w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2, w, h); camera.updateProjectionMatrix();
  if (!fitDist || !orbit.anim && Math.abs(view.dist - fitDist) < 1e-6) view.dist = x; else if (orbit.anim && orbit.anim.t.dist === fitDist) orbit.anim.t.dist = x;
  fitDist = x;
  Kern.linienFlaeche($('leaders'), w, h);
  if (!schmal()) $('befund').style.top = Math.ceil($('tools').getBoundingClientRect().bottom + 10) + 'px'; else $('befund').style.top = '';
  wzMessen(); lv++;
}

/* =====================================================================
   12. Beschriftung: Namen mit Fuehrungslinien zu sichtbaren Stellen
   ===================================================================== */
var lv = 0, zeigeNamen = true, LAB = {}, ANKER = {}, VIS = {}, labelBox = $('labels'), leaderSvg = $('leaders');
var sKey = '', sT = 0, schlange = [], sichtVer = 0, letzt = '', pv = V(0, 0, 0);
function ankerSammeln() {
  NAMEN.forEach(function (N) {
    var out = [];
    ['L', 'R'].forEach(function (s) {
      var pk = [];
      if (N.art === 'arterie') META.arteries.forEach(function (a) { if (a.name.indexOf(N.w) === 0 && (a.side === s || a.side === 'M' && s === 'R')) a.pts.forEach(function (p, i) { if (i % 3 === 1) pk.push({ p: p, n: null }); }); });
      else TEIL.forEach(function (T) {
        if (T.seite !== s) return; var p = T.geo.attributes.position.array, n = T.geo.attributes.normal.array;
        for (var j = 0; j < T.n; j++) if (!(T.art[j] & 3) && T.tiefe[j] < 60 && (N.art === 'lappen' ? T.lappen[j] === N.w : META.areas[T.feld[j]] === N.w)) pk.push({ p: [p[j * 3], p[j * 3 + 1], p[j * 3 + 2]], n: [n[j * 3], n[j * 3 + 1], n[j * 3 + 2]] });
      });
      var schritt = Math.max(1, Math.floor(pk.length / 90)), m = V(0, 0, 0), k = [];
      for (var i = 0; i < pk.length; i += schritt) { var w = V(0, 0, 0).fromArray(pk[i].p).applyMatrix4(root.matrixWorld); m.add(w); k.push({ p: w, n: pk[i].n ? V(0, 0, 0).fromArray(pk[i].n).transformDirection(root.matrixWorld) : null, s: s }); }
      m.multiplyScalar(1 / Math.max(1, k.length)); k.forEach(function (x) { x.m = m; out.push(x); });
    });
    ANKER[N.id] = { art: N.art, k: out };
  });
  KERNE.forEach(function (K) { var c = K.netz.geometry.boundingSphere.center.clone(), p = K.netz.geometry.attributes.position, b = 1e9, w = V(0, 0, 0), best = c.clone();   /* Knoten, der der Mitte am naechsten liegt */
    for (var i = 0; i < p.count; i += 3) { w.fromBufferAttribute(p, i); var e = w.distanceToSquared(c); if (e < b) { b = e; best.copy(w); } }
    var id = 'i_' + K.id; (ANKER[id] = ANKER[id] || { art: 'innen', k: [] }).k.push({ p: best.applyMatrix4(root.matrixWorld), n: null, s: K.seite, m: best }); });
  NAMEN.forEach(function (N) { LAB[N.id] = Kern.beschriftung(labelBox, leaderSvg, N.de, N.lat); LAB[N.id].h = N.h; });
  Object.keys(INNEN).forEach(function (id) { var q = INNEN[id].name.split(' ('); LAB['i_' + id] = Kern.beschriftung(labelBox, leaderSvg, q[0], (q[1] || '').replace(')', '')); LAB['i_' + id].h = hat(['Thalamus', 'Putamen', 'Ventrikel', 'Hippocampus', 'Balken'], id); });
}
function namenJetzt() {   /* welche Namen in dieser Ansicht gezeigt werden sollen */
  if (!zeigeNamen || !bereit || I.zerlegt > 0.02 || schmal() && $('info').classList.contains('show')) return [];
  var innen = I.innen && (I.deckend < 0.999 || I.schnitt !== 'aus');
  if (pk && (I.deckend < 0.999 || I.schnitt !== 'aus')) return Object.keys(ANKER).filter(function (id) { return id.indexOf('pk_') === 0 || innen && ANKER[id].art === 'innen' && !PK_KERN[id.slice(2)]; });
  if (innen) return Object.keys(ANKER).filter(function (id) { return ANKER[id].art === 'innen'; });
  if (I.schnitt !== 'aus') return [];
  return NAMEN.filter(function (N) { return N.art !== 'arterie' || I.arterien; }).map(function (N) { return N.id; });
}
function blick() { return [view.theta.toFixed(4), view.phi.toFixed(4), view.dist.toFixed(3), view.target.x.toFixed(3), view.target.y.toFixed(3), view.target.z.toFixed(3), window.innerWidth, window.innerHeight, lv].join('|'); }
/* In der ruhenden Ansicht je Bild einen Namen pruefen: die beste sichtbare Stelle suchen (hoechstens 6 Strahlen) */
function sichtPruefen(now) {
  var k = blick();
  if (k !== sKey) { sKey = k; sT = now; schlange = null; return; }
  if (orbit.anim || now - sT < 150) return;
  if (!schlange) schlange = namenJetzt().filter(function (id) { return !(schmal() && !LAB[id].h); });
  if (!schlange.length) return;
  var id = schlange.shift(), A = ANKER[id], r = V(0, 0, 0), kand = [];
  A.k.forEach(function (c) {
    if (!I[c.s]) return;
    pv.copy(c.p).project(camera); if (pv.z > 1 || Math.abs(pv.x) > 0.94 || Math.abs(pv.y) > 0.94) return;
    r.copy(camera.position).sub(c.p).normalize();
    if (I.schnitt !== 'aus' && ebene.distanceToPoint(c.p) < 0) return;
    var g = c.n ? c.n.dot(r) : 0; if (c.n && g < 0.35) return;
    kand.push({ c: c, g: (c.n ? g * 0.6 : 0) - c.p.distanceTo(c.m) / 6 + c.p.dot(r) / 9 });
  });
  kand.sort(function (a, b) { return b.g - a.g; });
  var neu = null, nur = I.L && I.R ? null : I.L ? 'L' : 'R';
  for (var i = 0; i < Math.min(6, kand.length) && !neu; i++) {
    var c = kand[A.art === 'innen' ? i : Math.floor(i * Math.min(kand.length, 24) / 6)].c; r.copy(camera.position).sub(c.p).normalize();
    if (A.art === 'innen' || freiVon(c.p, r, A.art === 'arterie' ? 0.3 : 0.22, nur, camera.position.distanceTo(c.p))) neu = c.p;
  }
  VIS[id] = neu; sichtVer++;
}
function namenSetzen(w, h) {
  var key = blick() + '|' + sichtVer; if (key === letzt) return; letzt = key;
  var eng = schmal(), r = bereich(w, h), cx = (r.x0 + r.x1) / 2, px = h / (2 * view.dist * Math.tan(camera.fov * PI / 360)), halb = ext[0] / 2 * px, da = {}, items = [];
  var L = Math.min(cx - 20, Math.max(r.x0 + r.labW, cx - halb - 14)), R = Math.max(cx + 20, Math.min(r.x1 - r.labW, cx + halb + 14));
  namenJetzt().forEach(function (id) {
    if (!VIS[id] || eng && !LAB[id].h) return;
    pv.copy(VIS[id]).project(camera); if (pv.z > 1) return;
    da[id] = 1; items.push({ id: id, x: (pv.x * 0.5 + 0.5) * w, y: (0.5 - pv.y * 0.5) * h });
  });
  Object.keys(LAB).forEach(function (id) { var b = LAB[id], v = da[id] ? '' : 'none'; b.el.style.display = v; b.ln.style.display = v; b.dot.style.display = v; });
  items.sort(function (a, b) { return a.x - b.x; });
  var nl = items.filter(function (i) { return i.x < cx; }).length, max = Math.ceil(items.length * 0.62); nl = Math.max(items.length - max, Math.min(max, nl));   /* Seiten etwa gleich voll */
  items.forEach(function (it, i) { it.l = i < nl; });
  var info = !eng && $('info').classList.contains('show') ? $('info').offsetHeight + 40 : 0;
  [true, false].forEach(function (l) {
    var g = items.filter(function (i) { return i.l === l; }).sort(function (a, b) { return a.y - b.y; }), oben = eng && !l ? 222 : r.y0 + 12,   /* rechts auf dem Handy unter dem Zurueck-Knopf des Atlas */
       unten = (eng ? r.y1 - 10 : h - 44) - (l ? info : 0), ab = Math.min(eng ? 28 : 36, (unten - oben) / Math.max(1, g.length - 1)), y = oben, i;
    g.forEach(function (it) { it.ly = Math.max(y, Math.min(unten, it.y)); y = it.ly + ab; });
    for (i = g.length - 1, y = unten; i >= 0; i--) { g[i].ly = Math.min(g[i].ly, y); y = g[i].ly - ab; }
    var ex = l ? L + 7 : R - 7, kn = ex + (l ? 14 : -14);
    for (var rd = 0, t = true; t && rd < 40; rd++) { t = false; for (i = 0; i < g.length; i++) for (var j = i + 1; j < g.length; j++) if (kreuzt(g[i], g[j], kn)) { var z = g[i].ly; g[i].ly = g[j].ly; g[j].ly = z; t = true; } }
    g.forEach(function (it) {
      var b = LAB[it.id]; b.el.className = 'lbl ' + (l ? 'l' : 'r'); b.el.style.left = (l ? L : R) + 'px'; b.el.style.top = it.ly + 'px'; b.el.style.transform = l ? 'translate(-100%,-50%)' : 'translateY(-50%)';
      b.ln.setAttribute('points', it.x + ',' + it.y + ' ' + kn + ',' + it.ly + ' ' + ex + ',' + it.ly); b.dot.setAttribute('cx', it.x); b.dot.setAttribute('cy', it.y);
    });
  });
}
function kreuzt(a, b, x) {
  var o = function (px, py, qx, qy, rx, ry) { return (qx - px) * (ry - py) - (qy - py) * (rx - px); };
  return o(a.x, a.y, x, a.ly, b.x, b.y) * o(a.x, a.y, x, a.ly, x, b.ly) < 0 && o(b.x, b.y, x, b.ly, a.x, a.y) * o(b.x, b.y, x, b.ly, x, a.ly) < 0;
}

/* =====================================================================
   13. Leiste: Reiter und Knoepfe
   ===================================================================== */
var REITERNAMEN = [['tabStrukturen', 'Strukturen'], ['tabAnsicht', 'Ansicht'], ['tabSA', 'Krankheiten'], ['tabSym', 'Symptome'], ['tabTh', 'Therapie'], ['tabBefund', 'Befund'], ['tabAufg', 'Aufgaben'], ['tabHilfe', 'Hilfe']];
function reiter(id) {
  REITERNAMEN.forEach(function (r) { $(r[0]).hidden = r[0] !== id; });
  Array.prototype.forEach.call($('reiter').children, function (b) { var an = b.dataset.tab === id; b.classList.toggle('on', an); b.setAttribute('aria-selected', String(an)); });
  $('rail').scrollTop = 0;
}
(function leiste() {
  $('reiter').setAttribute('role', 'tablist');
  REITERNAMEN.forEach(function (r) { var b = el('button', 'tab', r[1]); b.dataset.tab = r[0]; b.setAttribute('role', 'tab'); b.addEventListener('click', function () { reiter(r[0]); }); $('reiter').appendChild(b); });
  reiter('tabStrukturen');
  function auswahl(id, tu) { var box = $(id); Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { einer(box, b); tu(b.dataset.v); }); }); }
  function schalter(id, tu) { $(id).addEventListener('click', tu); }
  function regler(id, aus, tu) { var r = $(id), f = function () { $(aus).textContent = r.value + ' %'; tu(Number(r.value) / 100); }; r.addEventListener('input', f); $(aus).textContent = r.value + ' %'; }
  auswahl('farbe', function (v) { I.farbe = v; if (META) faerben(); legende(); });
  auswahl('schnitt', function (v) { I.schnitt = v; $('schnittRegler').hidden = v === 'aus'; stellen(); if (v !== 'aus') { fahre.apply(null, SCHNITT_BLICK[v]); ausschnitt(null); } });   /* Blick auf die Schnittflaeche */
  schalter('art', function () { I.arterien = !I.arterien; druck('art', I.arterien); stromNeu = true; stellen(); });
  schalter('innen', function () { I.innen = !I.innen; druck('innen', I.innen); if (I.innen && I.deckend > 0.999 && I.zerlegt < 0.02 && I.schnitt === 'aus') deckendSetzen(0.3); else if (!I.innen && !d && !pk) deckendSetzen(1); stellen(); });   /* hinter der deckenden Oberflaeche waeren sie nicht zu sehen */
  schalter('links', function () { halbAuto = false; haelfte('L', !I.L); stromNeu = true; stellen(); });
  schalter('rechts', function () { halbAuto = false; haelfte('R', !I.R); stromNeu = true; stellen(); });
  schalter('bLab', function () { zeigeNamen = !zeigeNamen; this.classList.toggle('on', zeigeNamen); lv++; });
  regler('expl', 'explWert', function (v) { delete lauf.zerlegen; delete lauf.teil; TEIL.forEach(function (T) { T.zurueck = 1; }); I.zerlegt = v; stellen(); });
  regler('durch', 'durchWert', function (v) { I.deckend = v; stellen(); });
  regler('schnittPos', 'schnittWert', function (v) { I.lage = v; stellen(); });
  schalter('zusammen', function () { zerlegen(0); }); schalter('auseinander', function () { zerlegen(1); });
  schalter('reset', function () { if (pk) { waehle(null); pkAnsicht(); return; } schnittAus(); if (I.zerlegt > 0.02) zerlegen(0); if (I.innen) { I.innen = false; druck('innen', false); } deckendSetzen(1); waehle(null); gehe('rechts'); });
  schalter('bCls', function () { waehle(null); });
  schalter('wVerschluss', function () { werkzeug(I.werkzeug === 'isch' ? null : 'isch'); }); schalter('wBlutung', function () { werkzeug(I.werkzeug === 'blut' ? null : 'blut'); });
  auswahl('kollat', function (v) { I.kollat = v; U.uColF.value = v === 'gut' ? 1.3 : 0.55; if (d) ausloesen(d.typ, d.knoten); else if (META) stromSetzen(wege(false)); });
  schalter('antikoag', function () { I.antikoag = !I.antikoag; druck('antikoag', I.antikoag); if (d) befund(); });
  auswahl('tempo', function (v) { zeit.tempo = Number(v); });
  schalter('pkVerlauf', pkVerlauf); schalter('pkOeffnen', pkOeffnen);
  $('pkRegler').addEventListener('input', function () { pkStopp(); pkSichtbar(); pkWert(Number(this.value)); });
  ['startStop', 'startStop2'].forEach(function (id) { schalter(id, function () { if (!d) { hinweis('Zuerst einen Verschluss oder eine Blutung auslösen.'); return; } laufen(!zeit.laeuft); }); });
  schalter('saNeu', function () { werkzeug(null); zuruecksetzen(); });
  schalter('pruefen', pruefen); schalter('pruefen2', pruefen);
  var M = { thCT: 'ct', thLyse: 'lyse', thTE: 'thrombektomie', thRR: 'rr', thGer: 'gerinnung', thOP: 'op', thCoil: 'aneurysma', thNimo: 'nimodipin' };
  Object.keys(M).forEach(function (id) { schalter(id, function () { massnahme(M[id]); }); });
  PFLEGE.forEach(function (p) {
    var b = el('button', null, p.name); b.setAttribute('aria-pressed', 'false'); $('pflege').appendChild(b);
    b.addEventListener('click', function () { if (pflege.has(p.id)) pflege.delete(p.id); else pflege.add(p.id); b.setAttribute('aria-pressed', String(pflege.has(p.id))); U.uCareF.value = 1 + 0.05 * pflege.size; $('pflegeText').textContent = p.text; if (d) befund(); });
  });
  PROPHYLAXE.forEach(function (x) { var p = el('p'); p.appendChild(el('b', null, x[0] + ': ')); p.appendChild(document.createTextNode(x[1])); $('prophylaxe').appendChild(p); });
  function liste(id, eintraege, tu) { eintraege.forEach(function (x, i) { var b = el('button', null, (id === 'aufgListe' ? i + 1 + '. ' : '') + x.titel); b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { einer($(id), b); tu(x); }); $(id).appendChild(b); }); }
  liste('symListe', SYMPTOME, function (s) { if (bereit) vorfuehren(s); });
  liste('aufgListe', AUFGABEN, function (a) { pkAus(); aufgabe = a; $('aufgKarte').hidden = false; $('aufgTitel').textContent = a.titel; $('aufgAuftrag').textContent = a.auftrag; $('aufgHinter').textContent = a.hinter; $('aufgErg').hidden = true; $('aufgErg2').hidden = true; bannerZeigen(); });
  legende();
})();

/* =====================================================================
   13b. Kamerafahrt zum Neuron (Knopf "Neuron", Infokarte "Primär-motorische Rinde"): Die Kamera fährt auf eine Stelle der motorischen Rinde zu, das Gehirn dreht sich dabei mit
   der Stelle zum Betrachter und blendet in der zweiten Hälfte aus; dort wächst die Nervenzelle aus der Form des Neuron-Moduls (organ.form) ein, stark vergrößert (NE_S). Ende =
   Startansicht des Neurons (organ.start, umgerechnet), dann die Adresse. Beim Zurückkommen (umg.von === 'neuron') erst das Nahbild, nach 450 ms die Fahrt zur Startansicht; ein
   laufendes Ereignis ist wieder da (Merker neMerker, nur im Speicher der Seite). Vorbild: darm.js 7b. Neue three.js-Objekte entstehen erst bei der Fahrt.
   ===================================================================== */
var NE_FELD = 'Primär-motorische Rinde';
var NE_S = 0.05;                                           /* cm im Gehirn je Einheit des Neuron-Modells */
var NE_START = { theta: 0, phi: 1.5, dist: 30, target: [0, 0, 0] };   /* Ersatz, falls das Skript des Neurons fehlt */
var fz = null, neGruppe = null, neM = [], neP = null, neWartet = false, neFehl = false, NE = null;
var neStep = function (a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function neModul() { return Kern.Organe && Kern.Organe.neuron; }
/* Zustand einer Stelle der Oberfläche: 0 = nicht betroffen, 1 bedroht, 2 abgestorben, 3 gerettet */
function neZustand(T, j) {
  if (!d) return 0;
  if (d.typ === 'isch') return d.isch.has(T.terr[j]) ? zustand(T.terr[j], T.dq[j]) : 0;
  if (d.art === 'sab' || !d.m) return 0;
  var p = T.geo.attributes.position.array, x = p[j * 3] - d.m.x, y = p[j * 3 + 1] - d.m.y, z = p[j * 3 + 2] - d.m.z, r = d.r + 1;
  return x * x + y * y + z * z < r * r ? 2 : 0;
}
/* betroffene Seiten des Feldes (aus betroffen(), also wie im Befund) */
function neFeld() {
  var seiten = {};
  if (d) betroffen().felder.forEach(function (x) { if (x.name === NE_FELD) seiten[x.s] = x.e; });
  return seiten;
}
function neSeite() {
  var f = neFeld(), s = f.L && f.R ? 'R' : f.L ? 'L' : f.R ? 'R' : d ? d.seite : 'R';
  if (!I[s]) s = s === 'L' ? 'R' : 'L';
  return s;
}
/* Stelle auf einer Windung (Normale zeigt nach außen, von dort frei zu sehen): bei einem Ereignis eine mit dem überwiegenden Zustand des Feldes, die der Mitte dieser Stellen am
   nächsten liegt; sonst die nächst der Feldmitte */
function neStelle() {
  var nr = META.areas.indexOf(NE_FELD), seite = neSeite(), f = neFeld()[seite], soll = f ? (d.typ === 'blut' ? 2 : ueberwiegt(f)) : 0, K = [], n = V(0, 0, 0);
  root.updateMatrixWorld(true);
  var nm = new THREE.Matrix3().getNormalMatrix(root.matrixWorld);
  TEIL.forEach(function (T, ti) {
    if (T.seite !== seite) return;
    var p = T.geo.attributes.position.array, no = T.geo.attributes.normal;
    for (var j = 0; j < T.n; j++) {
      if (T.feld[j] !== nr || T.art[j] & 3) continue;
      var w = V(p[j * 3], p[j * 3 + 1], p[j * 3 + 2]).applyMatrix4(root.matrixWorld);
      n.set(no.getX(j), no.getY(j), no.getZ(j)).applyMatrix3(nm).normalize();
      K.push({ t: ti, j: j, p: w, n: n.clone(), aussen: n.dot(w) / w.length(), tief: T.tiefe[j], z: neZustand(T, j) });
    }
  });
  var L = soll ? K.filter(function (k) { return k.z === soll; }) : K;
  if (!L.length) L = K;
  var mitte = V(0, 0, 0); L.forEach(function (k) { mitte.add(k.p); }); mitte.divideScalar(L.length);
  L.sort(function (a, b) { return a.p.distanceToSquared(mitte) - b.p.distanceToSquared(mitte); });
  var gut = L.filter(function (k) { return k.aussen > 0.6 && k.tief < 70; }), i;
  for (i = 0; i < gut.length && i < 60; i++) if (freiVon(gut[i].p, gut[i].n, 0.08, null)) return gut[i];
  return gut[0] || L[0];
}
/* Lage der Fahrt: Fußpunkt p und Normale n (Welt, ungedreht), Drehung q, die die Normale zum Betrachter des Neurons dreht */
function neLage(k) {
  var zm = neModul(), st = zm && zm.start ? zm.start(window.innerWidth, window.innerHeight) : NE_START;
  var sp = Math.sin(st.phi), blick = V(sp * Math.sin(st.theta), Math.cos(st.phi), sp * Math.cos(st.theta));
  return { p: k.p.clone(), q: new THREE.Quaternion().setFromUnitVectors(k.n, blick), pos0: root.position.clone(), q0: root.quaternion.clone() };
}
function neZiel(w, h) {
  var zm = neModul(), r = bereich(w, h), st = zm && zm.start ? zm.start(w, h) : null;
  if (!st) st = Object.assign({ versatz: [w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2] }, NE_START);
  return { theta: st.theta, phi: st.phi, dist: NE_S * st.dist, target: NE.p.clone().addScaledVector(V(st.target[0], st.target[1], st.target[2]), NE_S), versatz: st.versatz };
}
function neDrehung(f) {   /* Gehirn um den Fußpunkt drehen: f = 0 ohne Drehung, 1 Normale zum Betrachter */
  var q = new THREE.Quaternion().slerp(NE.q, f);
  root.quaternion.copy(q).multiply(NE.q0);
  root.position.copy(NE.pos0).sub(NE.p).applyQuaternion(q).add(NE.p);
}
function neBauen() {
  neGruppe = new THREE.Group(); neGruppe.name = 'Nervenzelle'; neGruppe.visible = false;
  neGruppe.position.copy(NE.p); neGruppe.scale.setScalar(NE_S); scene.add(neGruppe);
  neM = [];
  var zm = neModul(); if (!zm || !zm.form) return;
  var def = zm.form.matDef();
  var dazu = function (dd, mesh) {
    var o = {}, k, mt, op;
    for (k in dd[1]) o[k] = dd[1][k];
    mt = Kern.mat(dd[0], o, envTex); op = o.opacity === undefined ? 1 : o.opacity;
    mt.transparent = true; mt.opacity = 0; mt.depthWrite = op >= 1;
    neM.push({ m: mt, op: op });
    neGruppe.add(mesh(mt));
  };
  zm.form.teile().forEach(function (t) {
    var dd = def[t.mat];
    if (t.mat === 'axon' || t.mat === 'schnuerring') dd = [zm.form.ruhe, dd[1], dd[2]];   /* Ruhefarbe wie die Shader des Neurons */
    dazu(dd, function (mt) { return zm.form.teilMesh(t, mt, dd[2] + 10); });
  });
  zm.form.zusatz().forEach(function (t) {   /* zuführende Synapsen und Blutkörperchen wie im ersten Bild des Neurons */
    var dd = [t.farbe, t.opt, t.order];
    dazu(dd, function (mt) { if (t.glut) mt.emissive.copy(Kern.srgb(t.farbe)).multiplyScalar(t.glut); return t.mesh(mt); });
  });
}
function neDeckkraft(f) { neM.forEach(function (e) { e.m.opacity = e.op * f; }); neGruppe.visible = f > 0.002; }
function neAbbau() {   /* Neuron entsorgen, Gehirn in die Ausgangslage */
  if (neGruppe) { scene.remove(neGruppe); Kern.entsorgen(neGruppe, envTex); }
  neGruppe = null; neM = [];
  if (NE) { root.quaternion.copy(NE.q0); root.position.copy(NE.pos0); }
}
/* Alles außer dem Neuron zum Ausblenden vorbereiten (Hin- und Rückfahrt); merkt die Ursprungswerte */
function neAusblenden() {
  var mats = new Map(), altT = new Map(), altD = new Map(), obj = [];
  root.traverse(function (o) {
    if (!o.material || !o.visible) return;
    obj.push(o);
    [].concat(o.material).forEach(function (x) {
      if (!mats.has(x)) { mats.set(x, x.opacity); altT.set(x, x.transparent); altD.set(x, x.depthWrite); }
    });
  });
  var ui = Array.prototype.slice.call(umg.bereich.children);
  var altUi = ui.map(function (e) { return { op: e.style.opacity, pe: e.style.pointerEvents }; });
  ui.forEach(function (e) { e.style.pointerEvents = 'none'; });
  canvas.style.pointerEvents = 'none';
  labelBox.style.display = 'none'; leaderSvg.style.display = 'none';
  return { mats: mats, altT: altT, altD: altD, obj: obj, ui: ui, altUi: altUi, licht: lampe.intensity, fertig: false };
}
/* solange das Gehirn voll sichtbar ist, bleiben seine Materialien wie sie sind; beim Ausblenden durchscheinend, den Tiefenpuffer beschreiben sie bis 40 % Deckkraft (sonst sähe man
   durch das fast volle Gehirn hinein) */
function neMaterial(f, aus) {
  f.mats.forEach(function (op, x) {
    var t = aus < 0.999 ? true : f.altT.get(x), dw = aus < 0.4 ? false : f.altD.get(x);
    if (x.transparent !== t || x.depthWrite !== dw) { x.transparent = t; x.depthWrite = dw; x.needsUpdate = true; }
    x.opacity = op * aus;
  });
}
/* Merker: reine Daten des Ereignisses, damit es nach dem Ausflug wieder da ist */
var NE_FELDER = ['ct', 'tr', 'offen', 'log', 'lyse', 'te', 'rr', 'rev', 'op', 'coil', 'nimo', 'ml', 'lyBild', 'teBild'];
function neKopie(x) { return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); }
function neMerken() {
  var m = { kollat: I.kollat, antikoag: I.antikoag, pflege: Array.from(pflege), deckend: I.deckend, arterien: I.arterien, innen: I.innen, farbe: I.farbe, ereignis: null };
  if (d) {
    var f = {}; NE_FELDER.forEach(function (k) { if (d[k] !== undefined) f[k] = neKopie(d[k]); });
    m.ereignis = { typ: d.typ, knoten: d.knoten, t: zeit.t, felder: f, br: new Float32Array(brDaten) };
  }
  return m;
}
/* Schlaganfall mitnehmen: betrifft er die gezeigte Stelle? (gleiche Rechnung wie im Befund) */
function neWahl() {
  if (!d) return null;
  var e = neFeld()[neSeite()];
  if (!e) return { zustand: 0, betroffen: false };
  var z = d.typ === 'blut' ? 2 : ueberwiegt(e);
  return { zustand: z === 3 ? 0 : z, betroffen: true };
}
function neWiederherstellen(m) {
  var knopf = function (box, v) { var b = $(box).querySelector('[data-v="' + v + '"]'); if (b) b.click(); };
  if (I.farbe !== m.farbe) knopf('farbe', m.farbe);
  if (I.kollat !== m.kollat) knopf('kollat', m.kollat);
  if (I.antikoag !== m.antikoag) $('antikoag').click();
  PFLEGE.forEach(function (p, i) { if (m.pflege.indexOf(p.id) >= 0 && !pflege.has(p.id)) $('pflege').children[i].click(); });
  var E = m.ereignis;
  if (E) {
    ausloesen(E.typ, E.knoten);
    clearTimeout(Kern.toast._t); $('toast').classList.remove('show');
    Object.keys(E.felder).forEach(function (k) { d[k] = E.felder[k]; });
    brDaten.set(E.br); brTex.needsUpdate = true;
    zeit.t = E.t; U.uSimT.value = E.t;
    if (d.typ === 'isch') { if (d.offen) stromSetzen(wege(true)); }
    else if (d.art === 'sab') U.uSab.value.w = E.t > 0 ? 4 + 46 * (1 - Math.exp(-E.t / 6)) : 4;
    else haematomSetzen();
    if (d.lyBild || d.teBild) wegZeigen();
    therapieBild();
  }
  deckendSetzen(m.deckend);
  I.arterien = m.arterien; druck('art', m.arterien); I.innen = m.innen; druck('innen', m.innen);
  laufen(false); uhrZeigen(); befund(); platz(); stellen(); bannerZeigen(); stromNeu = true;
}
/* Fahrt zum Neuron; wartet, falls das Modul noch im Hintergrund geladen wird */
function neOeffnen() {
  if (fz || abgebaut || neWartet || !App.ready) return;
  if (neP && !neModul() && !neFehl) { neWartet = true; neP.then(function () { neWartet = false; if (!abgebaut) neOeffnen(); }); return; }
  pkAus(); laufen(false); werkzeug(null); waehle(null);
  delete lauf.zerlegen; delete lauf.teil;
  if (I.zerlegt > 0) { I.zerlegt = 0; TEIL.forEach(function (T) { T.zurueck = 1; }); $('expl').value = '0'; $('explWert').textContent = '0 %'; }
  schnittAus();
  neMerker = neMerken();
  Kern.Szenarien.wahl.neuron = neWahl();
  stellen();
  var k = neStelle();
  neMerker.stelle = { t: k.t, j: k.j };
  NE = neLage(k);
  var w = window.innerWidth, h = window.innerHeight, ziel = neZiel(w, h), r = bereich(w, h);
  var dth = ziel.theta - view.theta; dth -= Math.round(dth / (2 * PI)) * 2 * PI; ziel.theta = view.theta + dth;
  neBauen();
  var f = neAusblenden();
  orbit.anim = Kern.fahrt(view, { theta: ziel.theta, phi: ziel.phi, dist: ziel.dist, target: ziel.target }, 1200);
  f.hin = true; f.adresse = Kern.organAdresse('neuron'); f.a = orbit.anim;
  f.von = [w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2]; f.nach = ziel.versatz;
  fz = f;
}
$('bNeuron').onclick = neOeffnen;
$('iOpen').onclick = neOeffnen;
/* Rückkehr aus dem Neuron: Nahbild an der Stelle, alles andere ausgeblendet; die Fahrt zur Startansicht beginnt nach 450 ms */
function neRueckkehr() {
  var m = neMerker; neMerker = null;
  if (m) neWiederherstellen(m);
  var k = null;
  if (m && m.stelle) {
    var T = TEIL[m.stelle.t], j = m.stelle.j, p = T.geo.attributes.position.array, no = T.geo.attributes.normal;
    root.updateMatrixWorld(true);
    k = { p: V(p[j * 3], p[j * 3 + 1], p[j * 3 + 2]).applyMatrix4(root.matrixWorld), n: V(no.getX(j), no.getY(j), no.getZ(j)).applyMatrix3(new THREE.Matrix3().getNormalMatrix(root.matrixWorld)).normalize() };
  }
  NE = neLage(k || neStelle());
  var w = window.innerWidth, h = window.innerHeight, ziel = neZiel(w, h), r = bereich(w, h);
  neBauen();
  var f = neAusblenden();
  neMaterial(f, 0);
  f.ui.forEach(function (e) { e.style.opacity = '0'; });
  f.obj.forEach(function (o) { o.visible = false; });
  neDrehung(1); neDeckkraft(1); lampe.intensity = 0;
  view.theta = ziel.theta; view.phi = ziel.phi; view.dist = ziel.dist; view.target.copy(ziel.target);
  orbit.anim = null;
  f.hin = false; f.a = null; f.warte = performance.now() + 450;
  f.von = ziel.versatz; f.nach = [w / 2 - (r.x0 + r.x1) / 2, h / 2 - (r.y0 + r.y1) / 2];
  camera.setViewOffset(w, h, f.von[0], f.von[1], w, h);
  camera.updateProjectionMatrix();
  fz = f;
}
function neRueckZiel() {
  var w = window.innerWidth, h = window.innerHeight;
  return { theta: VON_RECHTS, phi: SEITLICH, dist: abstandFuer(EXT, bereich(w, h), camera.fov, h), target: V(ZIEL[0], ZIEL[1], ZIEL[2]) };
}
function neRueckEnde() {   /* Ursprungszustand wie nach einem normalen Aufbau */
  var w = window.innerWidth, h = window.innerHeight, z = neRueckZiel();
  neMaterial(fz, 1);
  fz.obj.forEach(function (o) { o.visible = true; });
  fz.ui.forEach(function (e, i) { e.style.opacity = fz.altUi[i].op; e.style.pointerEvents = fz.altUi[i].pe; });
  canvas.style.pointerEvents = '';
  labelBox.style.display = ''; leaderSvg.style.display = '';
  lampe.intensity = fz.licht; U.uSicht.value = 1;
  neAbbau();
  view.theta = z.theta; view.phi = z.phi; view.dist = z.dist; view.target.copy(z.target);
  orbit.anim = null; fitDist = z.dist;
  fz = null;
  stellen(); groesse(w, h, true); lv++;
}
/* je Bild während der Fahrt: Bildbereich, Deckkraft und Drehung mit derselben Glättung wie die Kamera; u: 0 = Startansicht, 1 = Nahbild */
function neFahrtBild(now) {
  if (!fz.a && now >= fz.warte) {   /* Rückfahrt beginnt: zur Startansicht, kürzester Weg beim Drehen */
    var z = neRueckZiel(), dth = z.theta - view.theta; dth -= Math.round(dth / (2 * PI)) * 2 * PI; z.theta = view.theta + dth;
    orbit.anim = fz.a = Kern.fahrt(view, z, 1200);
    fz.obj.forEach(function (o) { o.visible = true; });
  }
  var t = fz.a ? Math.min(1, Math.max(0, (now - fz.a.t0) / fz.a.d)) : 0, s = t * t * (3 - 2 * t), u = fz.hin ? s : 1 - s;
  var w = window.innerWidth, h = window.innerHeight, aus = 1 - neStep(0.5, 0.95, u);
  camera.setViewOffset(w, h, fz.von[0] + (fz.nach[0] - fz.von[0]) * s, fz.von[1] + (fz.nach[1] - fz.von[1]) * s, w, h);
  camera.updateProjectionMatrix();
  U.uSicht.value = aus;
  neMaterial(fz, aus);
  lampe.intensity = fz.licht * aus;
  fz.ui.forEach(function (e) { e.style.opacity = String(1 - u); });
  if (!fz.hin && t >= 1) { neRueckEnde(); return false; }
  neDrehung(u);
  neDeckkraft(neStep(0.5, 1, u));                                    /* wächst in der zweiten Hälfte der Hinfahrt ein, geht in der ersten der Rückfahrt */
  if (!fz.hin) return false;
  if (t >= 1 && !fz.fertig) { fz.fertig = true; fz.obj.forEach(function (o) { o.visible = false; }); return false; }
  return fz.fertig;   /* true erst ab dem Bild nach dem Endbild */
}

/* =====================================================================
   14. Renderschleife, Aufbau, Abbau
   ===================================================================== */
var t0 = performance.now(), last = t0, letzterBefund = 0, kamAlt = { near: camera.near, far: camera.far };
var App = window.GehirnApp = { neuron: neOeffnen, ready: false, aufbauMs: 0, dreiecke: tris, gehe: gehe, treffer: trefferAn, knoten: knotenAn, zustand: I, ausloesen: ausloesen, zuruecksetzen: zuruecksetzen, massnahme: massnahme, zeitSchritt: zeitSchritt, betroffen: betroffen,
  /* fuer die Pruefung: Arterie nach Name und Seite an der Stelle anteil (0..1) */
  stelle: function (name, seite, anteil) { var i = META.arteries.findIndex(function (a) { return a.name === name && a.side === seite; }); return NETZ.off[i] + Math.round(anteil * (NETZ.off[i + 1] - NETZ.off[i] - 1)); },
  strom: function () { return { uhr: uhr, teilchen: blutNetz.count, strecken: STR.length, spielt: spielt, tempo: tempo }; },
  stand: function (t) { spielt = false; uhr = t; stromNeu = pkNeu = true; }, parkinson: { an: pkAn, aus: pkAus, wert: pkWert, stand: pkStand }, ereignis: function () { return d; }, zeit: zeit, meta: function () { return META; },
  pruefeAufgabe: function (nr) { return AUFGABEN[nr].check(pruefWerte()); }, aufgaben: AUFGABEN, symptome: SYMPTOME };
var bereitMerker = false;
function loop(now) {
  var dt = Math.min(0.25, (now - last) / 1000); last = now;
  if (bereitMerker) { bereitMerker = false; bereit = true; uhr = 0; dt = 0; App.aufbauMs = Math.round(performance.now() - t0); App.ready = true; stromNeu = true; lv++; }   /* die Uhr beginnt in diesem Bild bei 0, unabhaengig von der Ladezeit */
  if (bereit) {
    if (spielt && !fz) uhr += Math.min(dt, 0.05) * tempo;
    if (U.uLyse.value > 0.5) U.uFlowT.value += dt;
    Object.keys(lauf).forEach(function (k) { if (lauf[k](now)) delete lauf[k]; });
    if (d && zeit.laeuft && !fz) { zeitSchritt(dt * zeit.tempo); if (now - letzterBefund > 700) { befund(); letzterBefund = now; } }
    if (pk && pk.lauf !== null) pkVerlaufSchritt(dt);
    if (!fz) { stroemungBild(); pkBild(); }
  }
  if (orbit.anim) orbit.anim = Kern.fahrtSchritt(view, orbit.anim, now);
  var weiter = fz ? neFahrtBild(now) : false;
  Kern.kamera(camera, view, 1 + 0.6 * I.zerlegt);
  lampe.position.copy(camera.position);
  renderer.render(scene, camera);
  if (fz) {
    if (weiter && fz.hin && !fz.gesetzt) { fz.gesetzt = true; location.hash = fz.adresse; }   /* Endbild ist gezeichnet */
    return;
  }
  if (bereit) { sichtPruefen(now); namenSetzen(window.innerWidth, window.innerHeight); }
}
organ.bild = loop; organ.groesse = groesse;
canvas.addEventListener('click', canvasKlick);
organ.abbauen = function () {
  abgebaut = true; bereit = false; bereitMerker = false; fz = null; pk = null; canvas.style.pointerEvents = ''; clearTimeout(Kern.toast._t);
  canvas.removeEventListener('click', canvasKlick); ZEIGER.forEach(function (z) { canvas.removeEventListener(z[0], z[1]); }); canvas.style.cursor = '';
  orbit.loesen(); if (wzBeob) wzBeob.disconnect(); wzLoeschen();
  scene.children.filter(function (o) { return !o.isLight; }).forEach(function (o) { Kern.entsorgen(o, envTex); });
  [volTex, terrTex, ABST.tex, brTex].forEach(function (t) { if (t) t.dispose(); });
  renderer.localClippingEnabled = clipVorher;
  camera.clearViewOffset(); camera.near = kamAlt.near; camera.far = kamAlt.far; camera.updateProjectionMatrix();
  Object.keys(LAB).forEach(function (id) { var b = LAB[id]; [b.el, b.ln, b.dot].forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); });
  labelBox.classList.remove('kurz');
  umg.bereich.innerHTML = ''; $('bootBar').style.width = ''; $('bootSt').textContent = '';
  var tt = $('toast'); tt.classList.remove('show'); tt.innerHTML = '';
  delete window.GehirnApp;
};
/* kommt man von woanders (Körper, Adresse), zählen Merker und mitgenommener Schlaganfall nicht mehr */
if (umg.von !== 'neuron' && umg.von !== 'parkinson') neMerker = null;
if (umg.von !== 'neuron') { Kern.Szenarien.wahl.neuron = null; }
if (umg.von !== 'parkinson') Kern.Szenarien.wahl.parkinson = null;
return bauen().then(function () {
  if (abgebaut) return;
  neP = Kern.organLaden('neuron', { ohneCss: true }).then(function (o) { return o; }, function (e) { neFehl = true; console.warn(e && e.message || e); return null; });   /* nur das Skript, im Hintergrund */
  if (umg.von === 'neuron') { neP.then(function () { if (!abgebaut) { neRueckkehr(); bereitMerker = true; } }); return; }
  if (umg.von === 'parkinson') { var pw = Kern.Szenarien.wahl.parkinson, pm = neMerker; neMerker = null; reiter('tabSA'); pkAn(pw ? pw.n : 100, pm); }
  bereitMerker = true;
}).catch(function (e) { if (abgebaut) return; console.error(e); $('bootSt').textContent = 'Fehler beim Aufbau: ' + e.message; });
}
Kern.organ('gehirn', organ);
})();
