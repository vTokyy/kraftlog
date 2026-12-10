/* Testet die App-Seite der Satz-Vorschläge: das Kontingent je Training
   (coachPlan), die Block-Regeln (blockLage), die Wochen-Sperre (plusJuengst)
   und den gemeldeten Fehler — Annehmen eines Vorschlags darf keinen neuen
   auslösen. Die Funktionen werden aus app.js extrahiert, Zustand und
   Übungsliste werden gestellt. */
const fs = require('fs');
global.window = {};
require(__dirname + '/coach.js');
const Coach = global.window.KraftlogCoach;
const src = fs.readFileSync(__dirname + '/app.js', 'utf8');

function hol(name) {
  const m = src.match(new RegExp('function ' + name + '\\([^)]*\\) \\{[\\s\\S]*?\\n\\}'));
  if (!m) { console.error('FEHLER: ' + name + ' nicht in app.js gefunden'); process.exit(1); }
  return m[0];
}
const namen = ['neeleAn', 'pauseDelta', 'schritt1Fuer', 'coachEx',
  'isDone', 'workingSets', 'sessionsFor', 'lastSessionFor', 'periodFuer', 'periodWoche',
  'rehaFuer', 'rehaAktiveGruppen', 'rehaExAktiv', 'repRangeText', 'coachKontext', 'kraftzielUebungen',
  'blockLage', 'plusJuengst', 'coachPlan', 'planSteht', 'progressionFor', 'wochenplanTage',
  'wochenplanVolumen', 'vorschlagAufSaetze', 'buildWoExercise', 'satzVorgabe'];

const EX = {
  bank:   { id: 'bank',   name: 'Bankdrücken', mg: 'Brust', eq: 'Langhantel', compound: true },
  butter: { id: 'butter', name: 'Butterfly', mg: 'Brust', eq: 'Maschine', compound: false },
  trizeps:{ id: 'trizeps',name: 'Trizepsdrücken', mg: 'Trizeps', eq: 'Kabelzug', compound: false },
  curl:   { id: 'curl',   name: 'Curls', mg: 'Bizeps', eq: 'Kurzhantel', compound: false },
  seit:   { id: 'seit',   name: 'Seitheben', mg: 'Schultern', eq: 'Kurzhantel', compound: false }
};
let S = null;
const A = new Function('Coach', 'getS', 'EX',
  'const S = new Proxy({}, { get: (_, k) => getS()[k], set: (_, k, v) => { getS()[k] = v; return true; } });\n' +
  'const TAG_MS = 86400000; const MGS = Object.keys(Coach.VOLUMEN);\n' +
  "const WP_TAGE = ['mo','di','mi','do','fr','sa','so'];\n" +
  "const WP_LABEL = { mo:'Montag', di:'Dienstag', mi:'Mittwoch', do:'Donnerstag', fr:'Freitag', sa:'Samstag', so:'Sonntag' };\n" +
  'const allExercises = () => Object.keys(EX).map(k => EX[k]);\n' +
  'const exById = id => EX[id];\n' +
  'const fmtMinSek = x => String(x);\n' +
  namen.map(hol).join('\n') +
  '\nreturn { coachPlan, planSteht, vorschlagAufSaetze, buildWoExercise, blockLage, plusJuengst, wochenplanVolumen, coachKontext };')(Coach, () => S, EX);

let fehler = 0;
function t(titel, ist, erw) {
  const ok = String(ist) === String(erw);
  if (!ok) fehler++;
  console.log((ok ? '  ok   ' : '  FEHL ') + titel + '   → ' + ist + (ok ? '' : '   ERWARTET ' + erw));
}
const TAG = 86400000;
const jetzt = Date.now();
const satz = (kg, reps) => ({ kg, reps, rpe: null, warmup: false, done: true, doneAt: 1, restSec: null });
/* Drei identische Einheiten je Übung, unter dem Wiederholungsziel = Plateau
   (am oberen Ziel würde der Coach stattdessen das Gewicht erhöhen). `tageHer` legt fest, wie lange
   die letzte her ist. */
function historie(ids, tageHer) {
  const out = [];
  [tageHer + 14, tageHer + 7, tageHer].forEach((d, i) => {
    out.push({
      id: 'w' + i, startedAt: jetzt - d * TAG, exercises: ids.map(id => ({
        exId: id, sets: [satz(50, 7), satz(50, 7), satz(50, 6)]
      }))
    });
  });
  return out;
}
function zustand(ids, extra) {
  const tpl = { id: 't1', name: 'Push', exercises: ids.map(id => ({ exId: id, sets: [{ reps: 8 }, { reps: 6 }, { reps: 6 }] })) };   // Zielbereich 6–8
  S = Object.assign({
    settings: { coach: true, incUpper: 2.5, incLower: 5 },
    exerciseSettings: {}, reha: {}, customExercises: [],
    templates: [tpl], wochenplan: { mo: 't1' },
    workouts: historie(ids, 8),
    activeWorkout: null
  }, extra || {});
  S.activeWorkout = { id: 'aw', exercises: ids.map(id => A.buildWoExercise(id, tpl.exercises.find(e => e.exId === id).sets, null)) };
}
const plus = () => A.coachPlan().map(r => r.satzPlus ? '+' : (r.satzMinus ? '-' : '.')).join('');
const laengen = () => A.coachPlan().map(r => r.plan.length).join('/');

console.log('\n=== Kontingent: höchstens einer je Muskelgruppe, zwei je Training ===');
const alle = ['bank', 'butter', 'trizeps', 'curl', 'seit'];
zustand(alle);
t('buildWoExercise friert die Satzzahl ein', S.activeWorkout.exercises[0].satzStart, 3);
t('alle fünf auf Plateau → Bank und Trizeps bekommen den Zusatzsatz', plus(), '+.+..');
t('Butterfly nennt den Grund', (A.coachPlan()[1].hinweis.find(h => h[0] === 'Sätze') || [])[1].indexOf('schon einen Zusatzsatz') >= 0, true);
t('Curls nennen das Trainings-Kontingent', (A.coachPlan()[3].hinweis.find(h => h[0] === 'Sätze') || [])[1].indexOf('Zusatzsätze vergeben') >= 0, true);

console.log('\n=== DER GEMELDETE FEHLER: Annehmen löst keinen neuen Vorschlag aus ===');
const vorher = laengen();
let wex = S.activeWorkout.exercises[0];
t('vor dem Annehmen steht der Plan noch nicht', A.planSteht(wex, A.coachPlan()[0]), false);
A.vorschlagAufSaetze(wex.sets, A.coachPlan()[0].kg, A.coachPlan()[0].reps, A.coachPlan()[0].plan);
t('nach dem ersten Annehmen: 4 Sätze in der Karte', wex.sets.length, 4);
t('… der Vorschlag ist derselbe wie vorher', laengen(), vorher);
t('… und gilt als übernommen', A.planSteht(wex, A.coachPlan()[0]), true);
for (let i = 0; i < 5; i++) A.vorschlagAufSaetze(wex.sets, A.coachPlan()[0].kg, A.coachPlan()[0].reps, A.coachPlan()[0].plan);
t('fünfmal weiter antippen: es bleiben 4 Sätze', wex.sets.length, 4);
t('… und die Vergabe im Training bleibt gleich', plus(), '+.+..');

console.log('\n=== Laufender Kraftblock: kein Zusatzsatz für Brust, Trizeps, Schultern ===');
zustand(alle, { exerciseSettings: { bank: { periode: { aktiv: true, basis: 50, saetze: 3, reps: 5, seit: jetzt - 1 * TAG } } } });
t('nur die Curls bekommen noch einen', plus(), '...+.');
t('Butterfly nennt den Block', (A.coachPlan()[1].hinweis.find(h => h[0] === 'Sätze') || [])[1].indexOf('läuft ein Kraftblock') >= 0, true);
t('die Block-Übung selbst folgt ihrem Blockplan', A.coachPlan()[0].periode.woche, 1);

console.log('\n=== Entlastungswoche des Blocks: Zubehör nimmt einen Satz heraus ===');
zustand(alle, { exerciseSettings: { bank: { periode: { aktiv: true, basis: 50, saetze: 3, reps: 5, seit: jetzt - 22 * TAG } } } });
t('Butterfly und Trizeps einen weniger, Seitheben nicht', plus(), '.--+.');
t('Butterfly: 2 statt 3 Sätze', A.coachPlan()[1].plan.length, 2);
wex = S.activeWorkout.exercises[1];
A.vorschlagAufSaetze(wex.sets, A.coachPlan()[1].kg, A.coachPlan()[1].reps, A.coachPlan()[1].plan);
t('Antippen streicht keinen Satz', wex.sets.length, 3);
t('… und der Vorschlag bleibt bei 2', A.coachPlan()[1].plan.length, 2);

console.log('\n=== Höchstens ein Zusatzsatz je Muskelgruppe und Woche ===');
zustand(alle);
/* Vor drei Tagen hatte Butterfly einen Satz mehr als in der Einheit davor. */
S.workouts.push({ id: 'neu', startedAt: jetzt - 3 * TAG, exercises: [{ exId: 'butter', sets: [satz(50, 7), satz(50, 7), satz(50, 6), satz(50, 6)] }] });
t('Brust ist diese Woche schon gewachsen → Bank bekommt keinen', plus(), '..++.');
t('plusJuengst nennt die Gruppe', Object.keys(A.plusJuengst()).join(','), 'Brust');

console.log('\n=== Mitarbeit ist nur Anzeige: Der Coach rechnet mit direkten Sätzen ===');
zustand(alle);
t('Anzeige Trizeps: 3 direkt + 3 Bank halb', A.wochenplanVolumen().Trizeps.gezaehlt, 4.5);
t('der Coach bekommt die 3 direkten', A.coachKontext('trizeps', S.activeWorkout.exercises[2]).wochenSaetze, 3);
/* Viel Bankdrücken im Plan darf dem Trizeps den Zusatzsatz nicht nehmen: 20
   Banksätze wären halb gezählt 10 „Trizepssätze", direkt bleiben es 3. */
S.templates[0].exercises[0].sets = Array.from({ length: 20 }, () => ({ reps: 6 }));
t('20 Banksätze im Plan ändern die Trizeps-Zahl des Coaches nicht', A.coachKontext('trizeps', S.activeWorkout.exercises[2]).wochenSaetze, 3);
t('… und der Trizeps bekommt weiterhin seinen Zusatzsatz', plus().charAt(2), '+');

console.log(fehler ? '\n' + fehler + ' FEHLER' : '\nAlle Fälle grün');
process.exit(fehler ? 1 : 0);
