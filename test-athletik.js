/* Testet die Athletik-Erweiterung (ab v47):
   1. Katalog: Sprünge, Schlitten, Halte- und Stufen-Übungen mit ihren Kennzeichen.
   2. Der Coach hält sich bei Übungen mit `hint` heraus, auch im Reha-Modus.
   3. Sprünge und Vorbereitung (`ohneVolumen`) zählen weder im Wochenplan noch in
      der Wochenstatistik als Arbeitssatz; Zeit- und Strecken-Übungen zählen nicht
      in die Tonnage.
   4. Sehnenzeit: Halteübungen zählen ihre Sekunden 1:1, Sprünge gar nicht.
   5. Plan-Import: neu anlegen, ersetzen, anhängen, überspringen; Übungs-Notizen
      aus der Datei nur dort, wo noch keine eigene steht.
   Die Funktionen werden aus app.js extrahiert (wie in test-neele.js), der Katalog
   ist der echte aus exercises.js. */
const fs = require('fs');
global.window = {};
require(__dirname + '/coach.js');
require(__dirname + '/exercises.js');
const Coach = global.window.KraftlogCoach;
const KATALOG = global.window.KRAFTLOG_EXERCISES;
const src = fs.readFileSync(__dirname + '/app.js', 'utf8');

function hol(name) {
  const m = src.match(new RegExp('function ' + name + '\\([^)]*\\) \\{[\\s\\S]*?\\n\\}'));
  if (!m) { console.error('FEHLER: ' + name + ' nicht in app.js gefunden'); process.exit(1); }
  return m[0];
}
const namen = ['neeleAn', 'pauseDelta', 'schritt1Fuer', 'coachEx',
  'isDone', 'workingSets', 'setVolume', 'zaehltTonnage', 'workoutVolume', 'sessionsFor', 'lastSessionFor',
  'periodFuer', 'periodWoche', 'rehaFuer', 'rehaAktiveGruppen', 'rehaExAktiv', 'repRangeText',
  'coachKontext', 'kraftzielUebungen', 'progressionFor', 'wochenplanTage', 'wochenplanVolumen',
  'weekStartMs', 'kwNummer', 'weeklyStats', 'rehaTutWocheSek',
  'normalizeTplExercise', 'planImportPlaene', 'backupAnlegen', 'planImportAnwenden'];

let S = null;
const speicher = {};
const A = new Function('Coach', 'getS', 'KATALOG', 'speicher',
  /* Der Proxy reicht alles an den aktuellen Testzustand durch. ownKeys und der
     Deskriptor sind nötig, damit JSON.stringify(S) (das Backup) den Zustand sieht. */
  'const S = new Proxy({}, { get: (_, k) => getS()[k], set: (_, k, v) => { getS()[k] = v; return true; },' +
  ' ownKeys: () => Reflect.ownKeys(getS()),' +
  ' getOwnPropertyDescriptor: (_, k) => ({ value: getS()[k], enumerable: true, configurable: true, writable: true }) });\n' +
  'const TAG_MS = 86400000; const MGS = window.KRAFTLOG_MUSKELGRUPPEN; const EQS = window.KRAFTLOG_EQUIPMENT;\n' +
  "const BACKUP_KEY = 'kraftlog-backup';\n" +
  'const localStorage = { setItem: (k, v) => { speicher[k] = v; } };\n' +
  'const save = () => {};\n' +
  'const fmtMinSek = x => String(x);\n' +
  "const WP_TAGE = ['mo','di','mi','do','fr','sa','so'];\n" +
  "const WP_LABEL = { mo:'Montag', di:'Dienstag', mi:'Mittwoch', do:'Donnerstag', fr:'Freitag', sa:'Samstag', so:'Sonntag' };\n" +
  'const allExercises = () => KATALOG.concat(S.customExercises);\n' +
  "const exById = id => allExercises().find(e => e.id === id) || { id, name: 'Gelöschte Übung', mg: MGS[0], eq: EQS[0], compound: false };\n" +
  namen.map(hol).join('\n') +
  '\nreturn { progressionFor, wochenplanTage, wochenplanVolumen, weeklyStats, workoutVolume, zaehltTonnage,' +
  ' rehaTutWocheSek, planImportAnwenden };')(Coach, () => S, KATALOG, speicher);

let fehler = 0;
function t(titel, ist, erw) {
  const ok = String(ist) === String(erw);
  if (!ok) fehler++;
  console.log((ok ? '  ok   ' : '  FEHL ') + titel + '   → ' + ist + (ok ? '' : '   ERWARTET ' + erw));
}
const jetzt = Date.now();
const satz = (kg, reps, warmup) => ({ kg, reps, rpe: null, warmup: !!warmup, done: true, doneAt: 1, restSec: null });
const ex = id => KATALOG.find(e => e.id === id);
function zustand(extra) {
  S = Object.assign({
    settings: { coach: true, neele: false, restCompound: 180, restIsolation: 150, incUpper: 2.5, incLower: 5 },
    exerciseSettings: {}, reha: {}, customExercises: [],
    templates: [], wochenplan: {}, workouts: [], activeWorkout: null
  }, extra || {});
  Object.keys(speicher).forEach(k => delete speicher[k]);
}

console.log('\n=== Katalog: die Athletik-Übungen ===');
const NEU = ['rdl-einbeinig', 'nordic-curl', 'copenhagen-plank', 'schlitten-rueckwaerts', 'beinstrecker-iso',
  'pogos', 'box-jump', 'lateral-bound', 'knee-to-wall', 'rad-locker', 'miniband-walks', 'tibialis-raises'];
t('alle zwölf vorhanden', NEU.filter(id => !ex(id)).length, 0);
t('keine doppelte id im Katalog', new Set(KATALOG.map(e => e.id)).size, KATALOG.length);
t('kein doppelter Name im Katalog', new Set(KATALOG.map(e => e.name.toLowerCase())).size, KATALOG.length);
t('Sprünge und Vorbereitung zählen nicht ins Volumen',
  KATALOG.filter(e => e.ohneVolumen).map(e => e.id).sort().join(','),
  ['pogos', 'box-jump', 'lateral-bound', 'knee-to-wall', 'rad-locker', 'miniband-walks', 'tibialis-raises'].sort().join(','));
t('wer nicht ins Volumen zählt, trägt auch einen Hinweis', KATALOG.filter(e => e.ohneVolumen && !e.hint).length, 0);
t('Halteübung ist nur die Beinstrecker-Isometrie', KATALOG.filter(e => e.iso).map(e => e.id).join(','), 'beinstrecker-iso');
t('einbeiniges RDL wird über Stufen gesteigert (Hinweis gesetzt)', !!ex('rdl-einbeinig').hint, true);
t('Schlitten und Isometrie brauchen ein Gewicht', [ex('schlitten-rueckwaerts').bw, ex('beinstrecker-iso').bw].map(Boolean).join('/'), 'false/false');
t('Rad lässt sich ohne Gewicht abhaken', ex('rad-locker').bw, true);

console.log('\n=== Coach hält sich heraus, auch im Reha-Modus ===');
zustand({ reha: { Beine: { aktiv: true, seit: jetzt, stufe: 2, stufeSeit: jetzt, basis: 1 } } });
['pogos', 'nordic-curl', 'copenhagen-plank', 'schlitten-rueckwaerts', 'beinstrecker-iso', 'rdl-einbeinig'].forEach(id => {
  const p = A.progressionFor(id, 3, 10, { satzStart: 3, sets: [satz(0, 10), satz(0, 10), satz(0, 10)] });
  t(id + ': manuell steigern', p.typ + ' / ' + /^Manuell steigern/.test(p.text), 'neu / true');
});
t('Begründung nennt Stufen', /Stufen/.test(A.progressionFor('nordic-curl', 3, 5, null).grund), true);
/* Gegenprobe ohne Reha: Der Beinstrecker bleibt beim Coach (die Reha-Bewertung selbst prüft test-reha.js). */
zustand();
const bs = A.progressionFor('beinstrecker', 15, 15, { satzStart: 3, sets: [satz(40, 15), satz(40, 15), satz(40, 15)] });
t('Beinstrecker: Coach bleibt aktiv', /^Manuell steigern/.test(bs.text), false);

console.log('\n=== Wochenplan: Sprünge und Vorbereitung sind keine Arbeitssätze ===');
const arbeit = (...reps) => reps.map(r => ({ reps: r }));
zustand({
  templates: [{ id: 't-legs', name: 'Legs', createdAt: 1, exercises: [
    { exId: 'tibialis-raises', restSec: 30, sets: [{ reps: 15, warmup: true, kg: 0 }, { reps: 15, warmup: true, kg: 0 }] },
    { exId: 'beinstrecker-iso', restSec: 75, sets: arbeit(30, 30, 30) },
    { exId: 'pogos', restSec: 60, sets: arbeit(10, 10, 10) },
    { exId: 'box-jump', restSec: 90, sets: arbeit(4, 4, 4) },
    { exId: 'schlitten-rueckwaerts', restSec: 90, sets: arbeit(20, 20, 20, 20) },
    { exId: 'beinstrecker', restSec: 120, sets: arbeit(15, 15, 15) },
    { exId: 'hip-thrusts', restSec: 120, sets: arbeit(10, 8, 8, 6) }
  ] }],
  wochenplan: { mi: 't-legs' }
});
const tage = A.wochenplanTage();
const saetzeVon = id => tage[0].uebungen.find(u => u.ex.id === id).saetze;
t('Pogos: 0 Sätze', saetzeVon('pogos'), 0);
t('Box Jump: 0 Sätze', saetzeVon('box-jump'), 0);
t('Tibialis (nur Aufwärmsätze): 0 Sätze', saetzeVon('tibialis-raises'), 0);
t('Schlitten zählt: 4 Sätze', saetzeVon('schlitten-rueckwaerts'), 4);
t('Isometrie zählt: 3 Sätze', saetzeVon('beinstrecker-iso'), 3);
const vol = A.wochenplanVolumen();
t('Beine direkt = Isometrie 3 + Schlitten 4 + Beinstrecker 3', vol.Beine.direkt, 10);
t('Gesäß direkt = Hip Thrust 4', vol['Gesäß'].direkt, 4);
t('Waden tauchen nicht auf', vol.Waden === undefined, true);
const check = Coach.wochenCheck(tage, {});
t('Coach-Check rechnet mit denselben Zahlen', check.volumen.Beine.direkt, 10);

console.log('\n=== Wochenstatistik und Tonnage aus dem Verlauf ===');
zustand({
  workouts: [{ id: 'w1', startedAt: jetzt - 1000, exercises: [
    { exId: 'pogos', sets: [satz(0, 10), satz(0, 10), satz(0, 10)] },
    { exId: 'schlitten-rueckwaerts', sets: [satz(80, 20), satz(80, 20), satz(80, 20), satz(80, 20)] },
    { exId: 'beinstrecker-iso', sets: [satz(60, 30), satz(60, 30), satz(60, 30)] },
    { exId: 'beinstrecker', sets: [satz(20, 15, true), satz(40, 15), satz(40, 15), satz(40, 15)] },
    { exId: 'hip-thrusts', sets: [satz(100, 8), satz(100, 8)] }
  ] }]
});
const kw = A.weeklyStats(1)[0];
t('Beine: 10 Sätze (Schlitten 4, Isometrie 3, Beinstrecker 3; Pogos 0)', kw.saetze.Beine, 10);
t('Sätze gesamt ohne Pogos', kw.saetzeGesamt, 12);
t('Tonnage Beine nur aus dem Beinstrecker', kw.tonnage.Beine, 3 * 15 * 40);
t('Tonnage gesamt = Beinstrecker + Hip Thrust', kw.tonnageGesamt, 1800 + 1600);
t('Tonnage des Workouts genauso', A.workoutVolume(S.workouts[0]), 3400);
t('Plank zählt nicht in die Tonnage', A.zaehltTonnage(ex('plank')), false);
t('Bankdrücken zählt', A.zaehltTonnage(ex('bankdruecken-lh')), true);

console.log('\n=== Sehnenzeit ===');
const hsr = [satz(40, 15), satz(40, 15), satz(40, 15)];
t('normale Übung: Wdh. × 6 s (unverändert)', Coach.rehaTut(hsr), 270);
t('normale Übung mit Übungsobjekt: gleich', Coach.rehaTut(hsr, ex('beinstrecker')), 270);
t('Isometrie 3 × 30 s zählt 90 s', Coach.rehaTut([satz(60, 30), satz(60, 30), satz(60, 30)], ex('beinstrecker-iso')), 90);
t('Isometrie: leichter Satz unter 70 % zählt nicht', Coach.rehaTut([satz(60, 45), satz(30, 45)], ex('beinstrecker-iso')), 45);
t('Pogos zählen nicht', Coach.rehaTut([satz(0, 10), satz(0, 10)], ex('pogos')), 0);
t('Schlitten zählt nicht', Coach.rehaTut([satz(80, 20)], ex('schlitten-rueckwaerts')), 0);
t('Woche: Beinstrecker 270 s + Isometrie 90 s, Rest 0', A.rehaTutWocheSek('Beine'), 360);

console.log('\n=== Plan-Import: ersetzen, anhängen, neu, überspringen ===');
const datei = (plaene, notizen, eigene) => ({
  typ: 'kraftlog-plaene', schemaVersion: 1, templates: plaene, customExercises: eigene || [], notizen: notizen
});
const planLegs = () => ({ id: 't-datei', name: 'Legs', createdAt: 5, exercises: [
  { exId: 'pogos', restSec: 60, sets: arbeit(10, 10, 10) },
  { exId: 'nordic-curl', restSec: 120, sets: arbeit(3, 3, 3) },
  { exId: 'hip-thrusts', restSec: 120, sets: arbeit(10, 8, 8, 6) },
  { exId: 'gibt-es-nicht', restSec: 60, sets: arbeit(5) }
] });
const NOTIZEN = { 'pogos': 'Steifes Sprunggelenk.', 'nordic-curl': 'Langsam runter.', 'hip-thrusts': 'Oben 1 s halten.', 'bankdruecken-lh': 'gehört nicht dazu' };
function mitLegs(extra) {
  zustand(Object.assign({
    templates: [
      { id: 't-legs', name: 'Legs', createdAt: 1, exercises: [
        { exId: 'kniebeugen', restSec: 180, sets: arbeit(5, 5, 5) },
        { exId: 'hip-thrusts', restSec: 150, sets: arbeit(8, 8) }
      ] },
      { id: 't-push', name: 'Push', createdAt: 2, exercises: [{ exId: 'bankdruecken-lh', restSec: 180, sets: arbeit(5, 5, 5) }] }
    ],
    wochenplan: { mi: 't-legs', di: 't-push' },
    exerciseSettings: { 'hip-thrusts': { notiz: 'Polster mitnehmen' } }
  }, extra || {}));
}

mitLegs();
let erg = A.planImportAnwenden(datei([planLegs()], NOTIZEN), ['ersetzen:t-legs']);
let legs = S.templates.find(x => x.id === 't-legs');
t('ersetzt: Legs', erg.ersetzt.join(','), 'Legs');
t('id, Name und Anlagedatum bleiben', [legs.id, legs.name, legs.createdAt].join('/'), 't-legs/Legs/1');
t('Übungen sind die aus der Datei, unbekannte fallen weg', legs.exercises.map(e => e.exId).join(','), 'pogos,nordic-curl,hip-thrusts');
t('Sätze übernommen', legs.exercises[2].sets.map(x => x.reps).join('/'), '10/8/8/6');
t('Pausenziel übernommen', legs.exercises[1].restSec, 120);
t('Wochenplan zeigt weiter auf den Plan', S.wochenplan.mi, 't-legs');
t('kein zweiter Legs-Plan', S.templates.length, 2);
t('anderer Plan unberührt', S.templates.find(x => x.id === 't-push').exercises.length, 1);
t('Backup geschrieben', !!speicher['kraftlog-backup'], true);
t('Backup enthält den alten Plan', JSON.parse(speicher['kraftlog-backup']).templates[0].exercises.map(e => e.exId).join(','), 'kniebeugen,hip-thrusts');
t('zwei Notizen neu', erg.notizen, 2);
t('Notiz für Pogos gesetzt', S.exerciseSettings.pogos.notiz, 'Steifes Sprunggelenk.');
t('eigene Notiz bleibt stehen', S.exerciseSettings['hip-thrusts'].notiz, 'Polster mitnehmen');
t('Notiz für Übung außerhalb des Plans wird ignoriert', S.exerciseSettings['bankdruecken-lh'] === undefined, true);

mitLegs();
erg = A.planImportAnwenden(datei([planLegs()], NOTIZEN), ['anhaengen:t-legs']);
legs = S.templates.find(x => x.id === 't-legs');
t('angehängt: bestehende Übungen bleiben vorne', legs.exercises.map(e => e.exId).join(','), 'kniebeugen,hip-thrusts,pogos,nordic-curl');
t('Hip Thrust stand schon drin: nicht doppelt', erg.doppelt, 1);
t('der vorhandene Hip Thrust behält seine Sätze', legs.exercises[1].sets.length, 2);
t('Ergebnis nennt den Plan', erg.angehaengt.join(','), 'Legs');
t('Backup auch beim Anhängen', !!speicher['kraftlog-backup'], true);

mitLegs();
erg = A.planImportAnwenden(datei([planLegs()], NOTIZEN), ['skip']);
t('überspringen: nichts geändert', S.templates.find(x => x.id === 't-legs').exercises.map(e => e.exId).join(','), 'kniebeugen,hip-thrusts');
t('überspringen: kein Backup, keine Notiz', [!!speicher['kraftlog-backup'], erg.notizen, erg.uebersprungen.join(',')].join('/'), 'false/0/Legs');

mitLegs();
erg = A.planImportAnwenden(datei([planLegs()], NOTIZEN), ['neu']);
t('neu bei vorhandenem Namen: übersprungen wie bisher', [erg.uebersprungen.join(','), S.templates.length].join('/'), 'Legs/2');

mitLegs();
const athletik = Object.assign(planLegs(), { name: 'Knie-Athletik' });
erg = A.planImportAnwenden(datei([athletik], NOTIZEN), ['neu']);
t('neu bei freiem Namen: angelegt', [erg.angelegt.join(','), S.templates.length].join('/'), 'Knie-Athletik/3');
t('neu: kein Backup nötig', !!speicher['kraftlog-backup'], false);
t('neu: Notizen kommen mit', erg.notizen, 2);

mitLegs();
erg = A.planImportAnwenden(datei([planLegs()], NOTIZEN), ['ersetzen:t-weg']);
t('Ziel gibt es nicht: übersprungen', [erg.uebersprungen.join(','), erg.ersetzt.length].join('/'), 'Legs/0');

mitLegs({ activeWorkout: { id: 'a', templateId: 't-legs', exercises: [] } });
erg = A.planImportAnwenden(datei([planLegs()], NOTIZEN), ['ersetzen:t-legs']);
t('laufendes Training aus dem Plan: nicht ersetzt', [erg.laeuft.join(','), S.templates[0].exercises[0].exId].join('/'), 'Legs/kniebeugen');

mitLegs();
erg = A.planImportAnwenden(datei([{ name: 'Leer', exercises: [{ exId: 'gibt-es-nicht', sets: arbeit(5) }] }], {}), ['ersetzen:t-legs']);
t('Plan ohne bekannte Übung ersetzt nichts', [erg.uebersprungen.join(','), S.templates[0].exercises.length].join('/'), 'Leer/2');

mitLegs();
erg = A.planImportAnwenden(datei([planLegs(), Object.assign(planLegs(), { name: 'Zweiter' })], NOTIZEN), ['ersetzen:t-legs', 'anhaengen:t-push']);
t('zwei Pläne, zwei Ziele', [erg.ersetzt.join(','), erg.angehaengt.join(',')].join(' | '), 'Legs | Push');
t('Push hat die drei Übungen dazu', S.templates.find(x => x.id === 't-push').exercises.length, 4);

mitLegs({ customExercises: [{ id: 'cu-1', name: 'Sissy Squat', mg: 'Beine', eq: 'Körpergewicht', compound: false }] });
erg = A.planImportAnwenden(datei(
  [{ name: 'Legs', exercises: [{ exId: 'cu-fremd', sets: arbeit(12, 12) }, { exId: 'cu-neu', sets: arbeit(8) }] }],
  { 'cu-fremd': 'Fersen erhöht.' },
  [{ id: 'cu-fremd', name: 'sissy squat', mg: 'Beine', eq: 'Körpergewicht' }, { id: 'cu-neu', name: 'Reverse Nordic', mg: 'Beine', eq: 'Körpergewicht' }]),
  ['ersetzen:t-legs']);
t('eigene Übung per Name auf die vorhandene umgeleitet', S.templates[0].exercises.map(e => e.exId).join(','), 'cu-1,cu-neu');
t('fehlende eigene Übung angelegt', S.customExercises.map(c => c.id).join(','), 'cu-1,cu-neu');
t('Notiz folgt der Umleitung', S.exerciseSettings['cu-1'].notiz, 'Fersen erhöht.');

zustand();
erg = A.planImportAnwenden(datei([planLegs()], NOTIZEN), ['neu']);
t('ohne eigene Pläne: einfach angelegt', [erg.angelegt.join(','), S.templates.length, erg.notizen].join('/'), 'Legs/1/3');

console.log('\n' + (fehler ? fehler + ' FEHLER' : 'Alle Fälle grün'));
process.exit(fehler ? 1 : 0);
