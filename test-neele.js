/* Testet den Neele-Modus (ab v46):
   1. Reha und Periodisierung ruhen, ohne dass Daten verloren gehen.
   2. Pausenziele des Coaches 30 s kürzer, nie unter 2:00.
   3. Die 1-kg-Frage: Sie erscheint nur, wenn eine Steigerung ansteht UND der
      normale 2,5-kg-Schritt mehr als 10 % der Last wäre (Curls ja, Beinpresse
      nie). Die Antwort entscheidet, ob der Coach über Gewicht oder über
      Wiederholungen steigert.
   Die Funktionen werden aus app.js extrahiert, Zustand und Übungsliste werden
   gestellt (wie in test-kontingent.js). */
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
const namen = ['neeleAn', 'pauseDelta', 'schritt1Fuer', 'coachEx', 'kgSchritt', 'schrittFrageOffen',
  'pauseStandard', 'restTarget',
  'isDone', 'workingSets', 'sessionsFor', 'lastSessionFor', 'periodFuer', 'periodWoche',
  'rehaFuer', 'rehaAktiveGruppen', 'rehaExAktiv', 'repRangeText', 'coachKontext', 'kraftzielUebungen',
  'progressionFor', 'wochenplanTage', 'wochenplanVolumen'];

const EX = {
  bank:    { id: 'bank',    name: 'Bankdrücken', mg: 'Brust', eq: 'Langhantel', compound: true },
  presse:  { id: 'presse',  name: 'Beinpresse', mg: 'Beine', eq: 'Maschine', compound: true },
  curl:    { id: 'curl',    name: 'Curls', mg: 'Bizeps', eq: 'Kurzhantel', compound: false },
  seit:    { id: 'seit',    name: 'Seitheben', mg: 'Schultern', eq: 'Kurzhantel', compound: false },
  thrust:  { id: 'thrust',  name: 'Hip Thrusts', mg: 'Gesäß', eq: 'Langhantel', compound: true },
  eigen:   { id: 'eigen',   name: 'Eigene Übung', mg: 'Nacken', eq: 'Maschine', compound: false }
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
  'function restDefault(exId) { return exById(exId).compound ? S.settings.restCompound : S.settings.restIsolation; }\n' +
  namen.map(hol).join('\n') +
  '\nreturn { neeleAn, pauseDelta, schritt1Fuer, coachEx, kgSchritt, schrittFrageOffen, pauseStandard, restTarget,' +
  ' rehaFuer, rehaAktiveGruppen, rehaExAktiv, periodFuer, periodWoche, kraftzielUebungen, progressionFor };')(Coach, () => S, EX);

let fehler = 0;
function t(titel, ist, erw) {
  const ok = String(ist) === String(erw);
  if (!ok) fehler++;
  console.log((ok ? '  ok   ' : '  FEHL ') + titel + '   → ' + ist + (ok ? '' : '   ERWARTET ' + erw));
}
const TAG = 86400000;
const jetzt = Date.now();
const satz = (kg, reps) => ({ kg, reps, rpe: null, warmup: false, done: true, doneAt: 1, restSec: null });
/* Zwei Einheiten je Übung mit denselben Sätzen: Das obere Ziel steht zweimal in
   Folge — der Reserve-Nachweis ohne RPE. Ab hier ist die Steigerung fällig. */
function historie(saetze) {
  return [15, 8].map((d, i) => ({
    id: 'w' + i, startedAt: jetzt - d * TAG,
    exercises: Object.keys(saetze).map(id => ({ exId: id, sets: saetze[id].map(([kg, r]) => satz(kg, r)) }))
  }));
}
function zustand(neele, extra) {
  S = Object.assign({
    settings: { coach: true, neele: neele, restCompound: 180, restIsolation: 150, incUpper: 2.5, incLower: 5 },
    exerciseSettings: {}, reha: {}, customExercises: [],
    templates: [], wochenplan: {}, workouts: [], activeWorkout: null
  }, extra || {});
}

console.log('\n=== Coach: Pausenziele mit Abschlag ===');
t('Abschlag ist 30 s', Coach.NEELE_PAUSE_DELTA, -30);
t('Beine 3:30 → 3:00', Coach.pauseFuer(EX.presse) + '/' + Coach.pauseFuer(EX.presse, -30), '210/180');
t('Gesäß 3:30 → 3:00', Coach.pauseFuer(EX.thrust) + '/' + Coach.pauseFuer(EX.thrust, -30), '210/180');
t('Brust 3:00 → 2:30', Coach.pauseFuer(EX.bank) + '/' + Coach.pauseFuer(EX.bank, -30), '180/150');
t('Bizeps 2:30 → 2:00', Coach.pauseFuer(EX.curl) + '/' + Coach.pauseFuer(EX.curl, -30), '150/120');
t('unbekannte Gruppe 2:30 → 2:00', Coach.pauseFuer(EX.eigen) + '/' + Coach.pauseFuer(EX.eigen, -30), '150/120');
t('nie unter 2:00, auch bei größerem Abschlag', Coach.pauseFuer(EX.curl, -90), 120);
t('ohne Abschlag bleibt der Begründungstext der alte', Coach.pauseInfo(EX.curl).grund === Coach.pauseInfo(EX.curl, 0).grund, true);
t('mit Abschlag nennt der Text die neue Zeit und den Grund',
  /^2:00 min/.test(Coach.pauseInfo(EX.curl, -30).grund) && Coach.pauseInfo(EX.curl, -30).grund.indexOf('Nuckols') > 0, true);

console.log('\n=== Coach: feines Raster je Übung ===');
const curl1 = Object.assign({}, EX.curl, { raster: 1 });
t('Raster ohne Angabe: Geräte-Tabelle', Coach.rasterFuer(EX.curl), 2.5);
t('Raster mit Angabe an der Übung', Coach.rasterFuer(curl1), 1);
t('12 kg, 2,5-kg-Raster: kein tragfähiger Schritt (21 %)', Coach.schritt(EX.curl, 12), null);
t('12 kg, 1-kg-Raster: Schritt 1 kg (8 %)', Coach.schritt(curl1, 12), 1);
t('6 kg, 1-kg-Raster: auch 1 kg ist zu grob (17 %)', Coach.schritt(curl1, 6), null);
t('30 kg Bankdrücken, 1-kg-Raster: 1 kg statt 2,5 kg', Coach.schritt(EX.bank, 30) + '/' + Coach.schritt(Object.assign({}, EX.bank, { raster: 1 }), 30), '2.5/1');

console.log('\n=== Coach: Markierung „normaler Schritt zu grob" ===');
const zwoelf = [satz(12, 10), satz(12, 10), satz(12, 10)];
const rGrob = Coach.empfehlung(EX.curl, zwoelf, zwoelf, 8, 10, {});
const rFein = Coach.empfehlung(curl1, zwoelf, zwoelf, 8, 10, {});
t('Curls 12 kg, 2,5-kg-Raster: über Wiederholungen, markiert mit 21 %', rGrob.typ + '/' + rGrob.kg + '/' + rGrob.grobPct, 'wdh/12/21');
t('Curls 12 kg, 1-kg-Raster: +1 kg, keine Markierung', rFein.typ + '/' + rFein.kg + '/' + rFein.grobPct, 'plus/13/undefined');
const dreizehn = [satz(12, 13), satz(12, 13), satz(12, 13)];
const rAus = Coach.empfehlung(EX.curl, dreizehn, dreizehn, 8, 10, {});
t('Curls 12 kg, Wiederholungen ausgereizt: grober Sprung, markiert', rAus.typ + '/' + rAus.kg + '/' + rAus.grobPct, 'plus/14.5/21');
const achtzig = [satz(80, 10), satz(80, 10), satz(80, 10)];
const rPresse = Coach.empfehlung(EX.presse, achtzig, achtzig, 8, 10, {});
t('Beinpresse 80 kg: normaler Schritt passt, keine Markierung', rPresse.typ + '/' + rPresse.kg + '/' + rPresse.grobPct, 'plus/85/undefined');
const dreissig = [satz(30, 8), satz(30, 8), satz(30, 8)];
const rBank = Coach.empfehlung(EX.bank, dreissig, dreissig, 6, 8, {});
t('Bankdrücken 30 kg: 2,5 kg sind 8 %, keine Markierung', rBank.typ + '/' + rBank.kg + '/' + rBank.grobPct, 'plus/32.5/undefined');
const zwanzig = [satz(20, 8), satz(20, 8), satz(20, 8)];
const rBank20 = Coach.empfehlung(EX.bank, zwanzig, zwanzig, 6, 8, {});
t('Bankdrücken 20 kg: 2,5 kg sind 13 %, markiert', rBank20.typ + '/' + rBank20.grobPct, 'wdh/13');
const rErst = Coach.empfehlung(EX.curl, zwoelf, null, 8, 10, {});
t('Ziel erst einmal getroffen (erst bestätigen): keine Markierung', rErst.typ + '/' + rErst.kg + '/' + rErst.grobPct, 'wdh/12/undefined');
const rUnter = Coach.empfehlung(EX.curl, [satz(12, 8), satz(12, 8)], null, 8, 10, {});
t('im Bereich, Ziel noch offen: keine Markierung', rUnter.typ + '/' + rUnter.grobPct, 'wdh/undefined');

console.log('\n=== App: Reha ruht, Daten bleiben ===');
const reha = { Beine: { aktiv: true, seit: jetzt - 30 * TAG, stufe: 2, stufeSeit: jetzt - 10 * TAG, basis: 0 } };
zustand(false, { reha: JSON.parse(JSON.stringify(reha)) });
t('Modus aus: Reha für Beine läuft', !!A.rehaFuer('Beine') + '/' + A.rehaAktiveGruppen().join(','), 'true/Beine');
t('Modus aus: Übung gilt als Reha-Übung', !!A.rehaExAktiv(EX.presse), true);
zustand(true, { reha: JSON.parse(JSON.stringify(reha)) });
t('Modus an: keine Reha', A.rehaFuer('Beine') + '/' + A.rehaAktiveGruppen().length, 'null/0');
t('Modus an: Übung ist keine Reha-Übung', A.rehaExAktiv(EX.presse), null);
t('Modus an: der Reha-Eintrag ist noch da und aktiv', S.reha.Beine.aktiv + '/' + S.reha.Beine.stufe, 'true/2');

console.log('\n=== App: Kraftblock ruht, Daten bleiben ===');
const block = { bank: { periode: { aktiv: true, basis: 50, saetze: 4, reps: 4, seit: jetzt - 1 * TAG } } };
zustand(false, { exerciseSettings: JSON.parse(JSON.stringify(block)) });
t('Modus aus: Block läuft', !!A.periodFuer('bank') + '/' + A.kraftzielUebungen().map(e => e.id).join(','), 'true/bank');
t('Modus aus: die Blockwoche gibt die Pause vor', A.restTarget('bank', null) === A.periodWoche('bank').pause, true);
zustand(true, { exerciseSettings: JSON.parse(JSON.stringify(block)) });
t('Modus an: kein Block, kein Kraftziel', A.periodFuer('bank') + '/' + A.kraftzielUebungen().length, 'null/0');
t('Modus an: Pause ist der Coach-Wert mit Abschlag', A.restTarget('bank', null), 150);
t('Modus an: der Block ist noch gespeichert', S.exerciseSettings.bank.periode.aktiv + '/' + S.exerciseSettings.bank.periode.basis, 'true/50');

console.log('\n=== App: Pausenziel ===');
zustand(false);
t('Modus aus: Beinpresse 3:30, Curls 2:30', A.restTarget('presse', null) + '/' + A.restTarget('curl', null), '210/150');
zustand(true);
t('Modus an: Beinpresse 3:00, Curls 2:00', A.restTarget('presse', null) + '/' + A.restTarget('curl', null), '180/120');
zustand(true, { exerciseSettings: { curl: { restSec: 200 } } });
t('Modus an: eigene Übungspause hat Vorrang', A.restTarget('curl', null), 200);
t('Modus an: Pause aus dem Plan hat Vorrang', A.restTarget('curl', 75), 75);
zustand(true); S.settings.coach = false;
t('Modus an, Coach aus: Pauschalwerte ohne Abschlag', A.restTarget('presse', null) + '/' + A.restTarget('curl', null), '180/150');

console.log('\n=== App: Antwort auf die 1-kg-Frage ===');
zustand(true);
t('noch nicht gefragt', A.schritt1Fuer('curl'), null);
t('ohne Antwort: Coach rechnet mit der Übung, wie sie ist', A.coachEx(EX.curl) === EX.curl, true);
t('ohne Antwort: Knöpfe in 2,5-kg-Schritten', A.kgSchritt('curl'), 2.5);
zustand(true, { exerciseSettings: { curl: { schritt1: true }, seit: { schritt1: false } } });
t('Ja: Coach bekommt das 1-kg-Raster', A.coachEx(EX.curl).raster, 1);
t('Ja: die Übung im Katalog bleibt unverändert', EX.curl.raster, undefined);
t('Ja: Knöpfe in 1-kg-Schritten', A.kgSchritt('curl'), 1);
t('Nein: kein Raster, Knöpfe 2,5 kg', (A.coachEx(EX.seit) === EX.seit) + '/' + A.kgSchritt('seit'), 'true/2.5');
zustand(false, { exerciseSettings: { curl: { schritt1: true } } });
t('Modus aus: eine gespeicherte Antwort wirkt nicht', (A.coachEx(EX.curl) === EX.curl) + '/' + A.kgSchritt('curl'), 'true/2.5');

console.log('\n=== App: wann die Frage erscheint ===');
zustand(true);
t('Schritt zu grob, keine Antwort: fragen', A.schrittFrageOffen(EX.curl, { typ: 'wdh', grobPct: 21 }), true);
t('Steigerung mit normalem Schritt: nicht fragen', A.schrittFrageOffen(EX.presse, { typ: 'plus', kg: 85 }), false);
t('keine Steigerung: nicht fragen', A.schrittFrageOffen(EX.curl, { typ: 'halten' }), false);
t('Deload: nicht fragen', A.schrittFrageOffen(EX.curl, { typ: 'deload' }), false);
zustand(true, { exerciseSettings: { curl: { schritt1: false } } });
t('schon mit Nein beantwortet: nicht wieder fragen', A.schrittFrageOffen(EX.curl, { typ: 'wdh', grobPct: 21 }), false);
zustand(false);
t('Modus aus: nie fragen', A.schrittFrageOffen(EX.curl, { typ: 'wdh', grobPct: 21 }), false);
zustand(true); S.settings.coach = false;
t('Coach aus: nie fragen', A.schrittFrageOffen(EX.curl, { typ: 'wdh', grobPct: 21 }), false);

console.log('\n=== Ganzer Weg: dieselbe Historie, drei Antworten ===');
const hist = historie({ curl: [[12, 10], [12, 10], [12, 10]], bank: [[30, 8], [30, 8], [30, 8]], presse: [[80, 10], [80, 10], [80, 10]] });
zustand(true, { workouts: JSON.parse(JSON.stringify(hist)) });
let p = A.progressionFor('curl', 8, 10, null);
t('Curls 12 kg, unbeantwortet: über Wiederholungen, Frage offen',
  p.typ + '/' + p.kg + '/' + A.schrittFrageOffen(EX.curl, p), 'wdh/12/true');
S.exerciseSettings.curl = { schritt1: true };
p = A.progressionFor('curl', 8, 10, null);
t('Curls, Antwort Ja: +1 kg, Frage weg', p.typ + '/' + p.kg + '/' + A.schrittFrageOffen(EX.curl, p), 'plus/13/false');
S.exerciseSettings.curl = { schritt1: false };
p = A.progressionFor('curl', 8, 10, null);
t('Curls, Antwort Nein: weiter über Wiederholungen, Frage weg',
  p.typ + '/' + p.kg + '/' + p.reps + '/' + A.schrittFrageOffen(EX.curl, p), 'wdh/12/11/false');
t('… und der Text sagt, wann der Sprung kommt', (p.hinweis.find(h => h[0] === 'Sprung kommt bei') || [])[1].indexOf('14,5 kg') >= 0, true);
p = A.progressionFor('bank', 6, 8, null);
t('Bankdrücken 30 kg: +2,5 kg wie immer, keine Frage',
  p.typ + '/' + p.kg + '/' + A.schrittFrageOffen(EX.bank, p), 'plus/32.5/false');
p = A.progressionFor('presse', 8, 10, null);
t('Beinpresse 80 kg: +5 kg wie immer, keine Frage',
  p.typ + '/' + p.kg + '/' + A.schrittFrageOffen(EX.presse, p), 'plus/85/false');
S.exerciseSettings.bank = { schritt1: true };
p = A.progressionFor('bank', 6, 8, null);
t('Bankdrücken, Schalter in der Übung von Hand an: +1 kg', p.typ + '/' + p.kg, 'plus/31');
zustand(false, { workouts: JSON.parse(JSON.stringify(hist)), exerciseSettings: { curl: { schritt1: true }, bank: { schritt1: true } } });
p = A.progressionFor('bank', 6, 8, null);
t('Modus aus: alles wie vor dem Neele-Modus', p.typ + '/' + p.kg + '/' + A.schrittFrageOffen(EX.bank, p), 'plus/32.5/false');

console.log('\n=== Design: Umschaltung ===');
{
  const meta = { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } };
  const doc = { documentElement: { dataset: {} }, querySelector: () => meta };
  const applyTheme = new Function('document', 'S', 'neeleAn', hol('applyTheme') + '\nreturn applyTheme;');
  const lauf = (neele, theme) => {
    const s = { settings: { neele: neele, theme: theme } };
    applyTheme(doc, s, () => s.settings.neele === true)();
    const d = doc.documentElement.dataset;
    return (d.theme || '-') + '/' + (d.neele || '-') + '/' + meta.attrs.content;
  };
  t('Modus aus, Automatisch: kein Attribut', lauf(false, 'auto'), '-/-/#0071e3');
  t('Modus aus, Dunkel: wie bisher', lauf(false, 'dunkel'), 'dunkel/-/#0071e3');
  t('Modus an, Auswahl Dunkel: trotzdem hell + Neele', lauf(true, 'dunkel'), 'hell/1/#c8186a');
  t('Modus an, Automatisch: hell + Neele', lauf(true, 'auto'), 'hell/1/#c8186a');
  t('Modus wieder aus: Auswahl gilt wieder, Neele-Attribut weg', lauf(false, 'dunkel'), 'dunkel/-/#0071e3');
}

console.log('\n=== Design: Kontraste der Neele-Palette (WCAG 2.1, aus style.css gelesen) ===');
{
  const css = fs.readFileSync(__dirname + '/style.css', 'utf8');
  const lies = block => {
    const o = {};
    block.replace(/--([a-z0-9-]+):\s*([^;]+);/g, (_, k, v) => { o[k] = v.trim(); return ''; });
    return o;
  };
  const hell = lies(css.match(/\n:root \{[\s\S]*?\n\}/)[0]);
  const neele = lies(css.match(/\n:root\[data-neele\] \{[\s\S]*?\n\}/)[0]);
  const V = Object.assign({}, hell, neele);
  const rgb = s => {
    if (s[0] === '#') return [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)).concat(1);
    const z = s.match(/rgba?\(([^)]+)\)/)[1].split(',').map(Number);
    return [z[0], z[1], z[2], z.length > 3 ? z[3] : 1];
  };
  const ueber = (v, h) => [0, 1, 2].map(i => v[i] * v[3] + h[i] * (1 - v[3])).concat(1);
  const lum = c => {
    const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const kon = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const pruef = (titel, vorn, hinten, soll) => {
    const k = kon(vorn, hinten);
    if (k < soll) fehler++;
    console.log((k >= soll ? '  ok   ' : '  FEHL ') + titel + '   → ' + k.toFixed(2) + ':1 (Soll ' + soll + ')');
  };
  const WEISS = [255, 255, 255, 1];
  t('Palette ist Pink: Markenrolle und Fond', V['blue'] + '/' + V['bg'] + '/' + V['card'], '#e83e8c/#fdf2f7/#ffffff');
  ['bg', 'card', 'card-2'].forEach(f => {
    const fl = rgb(V[f]);
    pruef('Text auf ' + f, rgb(V['text']), fl, 4.5);
    pruef('Zweittext auf ' + f, rgb(V['text-2']), fl, 4.5);
    pruef('Pink-Text auf ' + f, rgb(V['blue-ink']), fl, 4.5);
    pruef('Pink-Text auf weicher Pinkfläche über ' + f, rgb(V['blue-ink']), ueber(rgb(V['blue-soft']), fl), 4.5);
    pruef('Grün-Text auf weicher Grünfläche über ' + f, rgb(V['green-ink']), ueber(rgb(V['green-soft']), fl), 4.5);
    pruef('Orange-Text auf weicher Orangefläche über ' + f, rgb(V['orange-ink']), ueber(rgb(V['orange-soft']), fl), 4.5);
    pruef('Rot-Text auf weicher Rotfläche über ' + f, rgb(V['red-ink']), ueber(rgb(V['red-soft']), fl), 4.5);
    pruef('Pink-Füllung als Grafik auf ' + f, rgb(V['blue']), fl, 3);
  });
  pruef('Weiß auf Pink-Knopf und Statusleisten-Streifen', WEISS, rgb(V['blue-solid']), 4.5);
  pruef('Weiß auf Grün-Knopf', WEISS, rgb(V['green-solid']), 4.5);
  pruef('Toast (Fond-Farbe auf Textfarbe)', rgb(V['bg']), rgb(V['text']), 4.5);
  t('Streifen hinter der Statusleiste vorhanden', /:root\[data-neele\] #app::before \{[^}]*height: var\(--safe-top\); background: var\(--blue-solid\)/.test(css), true);
  t('Aktiver Tab nimmt die Textvariante', /:root\[data-neele\] \.tab\.active \{ color: var\(--blue-ink\); \}/.test(css), true);
}

console.log(fehler ? '\n' + fehler + ' FEHLER' : '\nAlle Fälle grün');
process.exit(fehler ? 1 : 0);
