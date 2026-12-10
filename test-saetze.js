/* Testet die beiden neuen Achsen des Coaches:
   1. Satzvorgabe — jede Empfehlung trägt einen vollständigen Satzplan
   2. Satzzahl    — sie ist eine eigene Progressionsachse, keine Dekoration
   Dazu die Periodisierung (4-Wochen-Block). */
global.window = {};
require(__dirname + '/coach.js');
const C = global.window.KraftlogCoach;

const bank   = { id: 'bd', name: 'Bankdrücken', mg: 'Brust', compound: true };
const curl   = { id: 'cu', name: 'Bizepscurl',  mg: 'Bizeps', compound: false };
const s = (kg, reps, rpe) => ({ kg, reps, rpe: rpe == null ? null : rpe });
const TAG = 86400000;

let fehler = 0;
function pruef(titel, ist, erwartet) {
  const ok = String(ist) === String(erwartet);
  if (!ok) fehler++;
  console.log((ok ? '  ok   ' : '  FEHL ') + titel + '   → ' + ist + (ok ? '' : '   ERWARTET ' + erwartet));
}
const schema = r => (r.plan || []).map(p => p.reps).join('/');
const lasten = r => (r.plan || []).map(p => p.kg).join('/');

console.log('\n########## 1. Jede Empfehlung trägt alle Arbeitssätze ##########\n');
const r1 = C.empfehlung(bank, [s(100, 8), s(100, 8), s(100, 7)], [s(100, 8), s(100, 7), s(100, 7)], 6, 8);
pruef('Steigerung: 3 Sätze im Plan', r1.plan.length, 3);
/* Oberkörper-Grundübung: 2,5 % auf 100 kg = 2,5 kg. Das Wiederholungsziel an der
   neuen Last ist über e1RM zurückgerechnet, nicht auf repMin gesetzt. */
pruef('Steigerung: alle Sätze auf der neuen Last', lasten(r1), '102.5/102.5/102.5');
pruef('Steigerung: Abfall nach hinten eingeplant', schema(r1), '7/7/6');
pruef('Steigerung: planText steht', !!r1.planText, true);

const r2 = C.empfehlung(curl, [s(12, 12), s(12, 11), s(12, 10)], null, 8, 12);
pruef('Ohne Historie davor trotzdem ein voller Plan', r2.plan.length, 3);

console.log('\n########## 2. Kein Satz unter 75 % des ersten ##########\n');
/* 10/8/5 = −50 % Abfall. Die Vorgabe darf diesen Einbruch nicht fortschreiben. */
const r3 = C.empfehlung(curl, [s(40, 10), s(40, 8), s(40, 5)], null, 6, 10);
pruef('Vorgabe bricht nicht auf 5 ein', schema(r3), '10/9/8');

console.log('\n########## 3. Satzzahl: letzte Stellschraube, nicht die erste ##########\n');
/* Ein Zusatzsatz braucht ein echtes Plateau: DREI Einheiten, in denen sich
   weder Gewicht noch Wiederholungen bewegt haben. `einheiten` trägt die
   datierte Historie; die letzte davon ist `ws`, die vorletzte `wsDavor`. */
const gleich = [s(100, 7), s(100, 7), s(100, 6)];
const hist = (...l) => l.map((ws, i) => ({ ts: 1000 + i, ws }));
const plateau = { satzStart: 3, sessionSaetze: 3, wochenSaetze: 6, einheiten: hist(gleich, gleich, gleich) };
const rPlus = C.empfehlung(bank, gleich, gleich, 6, 8, plateau);
pruef('Plateau über drei Einheiten + effizienter Bereich → ein Satz mehr', rPlus.plan.length, 4);
pruef('… und das wird auch so gemeldet', rPlus.satzPlus, true);

/* DER GEMELDETE FEHLER: Nach dem Annehmen stehen vier Sätze in der Karte. Früher
   war das die neue Basis und der Coach verlangte sofort den fünften. */
const rNach = C.empfehlung(bank, gleich, gleich, 6, 8, Object.assign({}, plateau, { sessionSaetze: 4 }));
pruef('Nach dem Annehmen (4 in der Karte) bleibt der Vorschlag bei 4', rNach.plan.length, 4);
const rNach2 = C.empfehlung(bank, gleich, gleich, 6, 8, Object.assign({}, plateau, { sessionSaetze: 5 }));
pruef('Auch mit von Hand ergänztem 5. Satz verlangt der Coach keinen 6.', rNach2.plan.length, 4);

const rZwei = C.empfehlung(bank, gleich, gleich, 6, 8, { satzStart: 3, sessionSaetze: 3, wochenSaetze: 6, einheiten: hist(gleich, gleich) });
pruef('Nur zwei Einheiten Verlauf → kein Zusatzsatz', rZwei.plan.length + '/' + rZwei.satzPlus, '3/false');

/* Wiederholungen steigen bei gleicher Last: Das ist doppelte Progression, kein
   Stillstand. Genau dieser Fall löste früher bei fast jeder Übung „+1 Satz" aus. */
const a1 = [s(100, 6), s(100, 6), s(100, 5)], a2 = [s(100, 7), s(100, 6), s(100, 5)], a3 = [s(100, 7), s(100, 6), s(100, 6)];
const rReps = C.empfehlung(bank, a3, a2, 6, 8, { satzStart: 3, sessionSaetze: 3, wochenSaetze: 6, einheiten: hist(a1, a2, a3) });
pruef('Wiederholungen steigen bei gleicher Last → kein Zusatzsatz', rReps.plan.length + '/' + rReps.satzPlus, '3/false');
pruef('fortschritt(): 8/7/6 → 8/8/7 zählt als Fortschritt', C.fortschritt([s(100, 8), s(100, 7), s(100, 6)], [s(100, 8), s(100, 8), s(100, 7)]), true);
pruef('fortschritt(): gleiche Zahlen sind keiner', C.fortschritt(gleich, gleich), false);
pruef('fortschritt(): weniger Last ist keiner', C.fortschritt(gleich, [s(95, 9), s(95, 9), s(95, 9)]), false);

const rVoll = C.empfehlung(bank, gleich, gleich, 6, 8, Object.assign({}, plateau, { wochenSaetze: 10 }));
pruef('Wochenvolumen würde über den effizienten Bereich (10) steigen → kein Satz mehr', rVoll.plan.length, 3);
const rRand = C.empfehlung(bank, gleich, gleich, 6, 8, Object.assign({}, plateau, { wochenSaetze: 9 }));
pruef('… genau bis 10 ist es noch erlaubt', rRand.plan.length, 4);

const vierer = [s(100, 7), s(100, 7), s(100, 7), s(100, 6)];
const rVier = C.empfehlung(bank, vierer, vierer, 6, 8, { satzStart: 4, sessionSaetze: 4, wochenSaetze: 6, einheiten: hist(vierer, vierer, vierer) });
pruef('Bei 4 Sätzen legt der Coach keinen dazu', rVier.plan.length + '/' + rVier.satzPlus, '4/false');

const rDeckel = C.empfehlung(bank,
  [s(100, 7), s(100, 7), s(100, 7), s(100, 7), s(100, 6)],
  [s(100, 7), s(100, 7), s(100, 7), s(100, 7), s(100, 6)], 6, 8, { sessionSaetze: 5, wochenSaetze: 6 });
pruef('5 von Hand gesetzte Sätze bleiben 5', rDeckel.plan.length, 5);

const rFrisch = C.empfehlung(bank, gleich, [s(100, 7), s(100, 7)], 6, 8,
  { satzStart: 3, sessionSaetze: 3, wochenSaetze: 6, einheiten: hist([s(100, 7), s(100, 7)], [s(100, 7), s(100, 7)], gleich) });
pruef('Satzzahl gerade erst geändert → erst setzen lassen', rFrisch.plan.length, 3);

const rHoch = C.empfehlung(bank, [s(100, 8), s(100, 8), s(100, 7)], [s(100, 8), s(100, 8), s(100, 7)], 6, 8,
  { satzStart: 3, sessionSaetze: 3, wochenSaetze: 6, einheiten: hist(gleich, gleich, gleich) });
pruef('Wenn die Last steigt, bleibt die Satzzahl stehen', rHoch.typ + '/' + rHoch.plan.length, 'plus/3');

const rSperre = C.empfehlung(bank, gleich, gleich, 6, 8, Object.assign({}, plateau, { plusSperre: 'Kontingent verbraucht.' }));
pruef('Kontingent des Trainings verbraucht → kein Satz mehr', rSperre.plan.length + '/' + rSperre.satzPlus, '3/false');
pruef('… und der Grund steht im Hinweis', (rSperre.hinweis.find(h => h[0] === 'Sätze') || [])[1].indexOf('Kontingent verbraucht.') >= 0, true);

const rWeg = C.empfehlung(bank, gleich, gleich, 6, 8, Object.assign({}, plateau, { sessionSaetze: 2 }));
pruef('Im Training gestrichene Sätze holt der Coach nicht über den Start hinaus zurück', rWeg.plan.length, 3);

/* Entlastungswoche eines laufenden Blocks: Zubehör derselben Muskelgruppen
   nimmt einen Satz heraus — bezogen auf den Trainingsstart, nicht auf die Karte. */
const rDl = C.empfehlung(curl, [s(12, 12), s(12, 11), s(12, 10)], null, 8, 12, { satzStart: 3, sessionSaetze: 3, blockDeload: 'Entlastungswoche im Block von Bankdrücken.' });
pruef('Block-Entlastungswoche → ein Satz weniger', rDl.plan.length + '/' + rDl.satzMinus, '2/true');
const rDl2 = C.empfehlung(curl, [s(12, 12), s(12, 11), s(12, 10)], null, 8, 12, { satzStart: 3, sessionSaetze: 2, blockDeload: 'Entlastungswoche im Block von Bankdrücken.' });
pruef('… und nach dem Streichen nicht noch einer', rDl2.plan.length, 2);

console.log('\n########## 3b. Wochensätze: gerechnet wird direkt, Mitarbeit ist nur Anzeige ##########\n');
const rudern  = { id: 'ru', name: 'Langhantelrudern', mg: 'Rücken', compound: true };
const kreuz   = { id: 'kh', name: 'Kreuzheben', mg: 'Rücken', compound: true };
const revcurl = { id: 'rc', name: 'Reverse Curls', mg: 'Unterarme', compound: false };
const handg   = { id: 'hg', name: 'Handgelenk-Curls', mg: 'Unterarme', compound: false };
const butter  = { id: 'bu', name: 'Butterfly', mg: 'Brust', compound: false };
const beuge   = { id: 'kb', name: 'Kniebeugen', mg: 'Beine', compound: true };
const seit    = { id: 'sh', name: 'Seitheben', mg: 'Schultern', compound: false };
pruef('Rudern arbeitet für den Bizeps mit', C.mitMuskeln(rudern).join(','), 'Bizeps');
pruef('Kreuzheben zählt für Beine und Gesäß, nicht für den Bizeps', C.mitMuskeln(kreuz).join(','), 'Beine,Gesäß');
pruef('Reverse Curls zählen für den Bizeps', C.mitMuskeln(revcurl).join(','), 'Bizeps');
pruef('Handgelenk-Curls nicht', C.mitMuskeln(handg).join(','), '');
pruef('Bankdrücken zählt für den Trizeps', C.mitMuskeln(bank).join(','), 'Trizeps');
pruef('Isolationsübung zählt nur für sich', C.mitMuskeln(butter).join(','), '');
const vol = C.volumenZaehlen([{ ex: rudern, saetze: 4 }, { ex: curl, saetze: 3 }, { ex: revcurl, saetze: 5 }]);
pruef('4 Rudern + 3 Curls + 5 Reverse Curls → Bizeps 3 direkt, 9 indirekt', vol.Bizeps.direkt + '/' + vol.Bizeps.indirekt, '3/9');
pruef('… Anzeige „mit Mitarbeit": 3 + 9/2', vol.Bizeps.gezaehlt, 7.5);
pruef('Trizeps hat eine eigene, niedrigere Obergrenze (12)', C.volumenStufe('Trizeps', 12) + '/' + C.volumenStufe('Trizeps', 13), 'solide/viel');
pruef('Stufe: 3 = wenig', C.volumenStufe('Brust', 3), 'wenig');
pruef('Stufe: 8 = effizient', C.volumenStufe('Brust', 8), 'effizient');
pruef('Stufe: 14 = solide', C.volumenStufe('Brust', 14), 'solide');
pruef('Stufe: 19 = viel', C.volumenStufe('Brust', 19), 'viel');
pruef('Stufe: Waden ohne Sätze = optional', C.volumenStufe('Waden', 0), 'optional');

console.log('\n########## 3c. Wochen-Check: konkrete Vorschläge ##########\n');
const tage = [
  { label: 'Montag', plan: 'Push', uebungen: [{ ex: bank, saetze: 5 }, { ex: butter, saetze: 3 }, { ex: seit, saetze: 4 }] },
  { label: 'Dienstag', plan: 'Pull', uebungen: [{ ex: rudern, saetze: 5 }, { ex: curl, saetze: 6 }, { ex: revcurl, saetze: 5 }] },
  { label: 'Donnerstag', plan: 'Pull 2', uebungen: [{ ex: rudern, saetze: 5 }, { ex: curl, saetze: 6 }, { ex: beuge, saetze: 4 }] }
];
const chk = C.wochenCheck(tage, { geschuetzt: ['Beine'], kraft: [{ ex: bank }] });
/* Bizeps: 12 direkt. Dazu 10 Rudern und 5 Reverse Curls als Mitarbeit — die
   stehen in der Anzeige (19,5), dürfen aber NICHTS auslösen. So entschieden am
   10.12.2026: Die halben Sätze sind Anzeige, keine Trainerlogik. */
pruef('Anzeige: Bizeps mit Mitarbeit 19,5', chk.volumen.Bizeps.gezaehlt, 19.5);
pruef('… gerechnet wird mit den 12 direkten', chk.volumen.Bizeps.direkt, 12);
pruef('Mitarbeit allein löst KEINEN Vorschlag aus (12 direkt, Obergrenze 16)', chk.punkte.some(p => p.mg === 'Bizeps'), false);
/* Erst mit 18 direkten Sätzen liegt der Bizeps über seiner Obergrenze. */
const tageViel = JSON.parse(JSON.stringify(tage));
tageViel[1].uebungen[1].saetze = 9;
tageViel[2].uebungen[1].saetze = 9;
const chkViel = C.wochenCheck(tageViel, { geschuetzt: ['Beine'], kraft: [{ ex: bank }] });
const pViel = chkViel.punkte.find(p => p.art === 'viel' && p.mg === 'Bizeps');
pruef('18 direkte Bizepssätze → Streichvorschlag', !!pViel, true);
pruef('… genau zwei Sätze, gleichmäßig aus beiden Einheiten', pViel.zeilen.join(' | '),
  'Dienstag, „Pull": Bizepscurl von 9 auf 8 Sätze | Donnerstag, „Pull 2": Bizepscurl von 9 auf 8 Sätze');
pruef('… danach an der Obergrenze', chkViel.nachher.Bizeps.direkt, 16);
pruef('Beine im Reha-Modus: weder Streichen noch Ergänzen', chk.punkte.some(p => p.mg === 'Beine'), false);
const pKraft = chk.punkte.find(p => p.art === 'kraft');
pruef('Kraftziel an nur einem Tag → Hinweis auf zweite Einheit', pKraft.zeilen[0], 'Montag: Bankdrücken von 5 auf 3 Sätze');
pruef('Die Kraftziel-Übung ist nie Streichkandidat', chk.punkte.filter(p => p.art === 'viel').every(p => p.zeilen.every(z => z.indexOf('Bankdrücken') < 0)), true);
pruef('Trizeps ohne direkten Satz → Ergänzen bis zur Mindestdosis', (chk.punkte.find(p => p.art === 'wenig' && p.mg === 'Trizeps') || {}).zeilen.join(''),
  'Montag, „Push": 4 Sätze Trizeps ergänzen');
const leer = C.wochenCheck([], {});
pruef('Leerer Plan → keine Punkte', leer.punkte.length, 0);
/* Der Brust-Tag aus der Rückfrage: 5 Bank + 3 Butterfly + 2 Schrägbank = 10 an einem Tag */
const schraeg = { id: 'sb', name: 'Schrägbankdrücken', mg: 'Brust', compound: true };
const brusttag = C.wochenCheck([{ label: 'Montag', plan: 'Brust', uebungen: [{ ex: bank, saetze: 5 }, { ex: butter, saetze: 3 }, { ex: schraeg, saetze: 2 }] }], {});
pruef('10 Brustsätze an einem Tag liegen unter der Sättigung (11)', brusttag.punkte.some(p => p.art === 'einheit'), false);
const zuviel = C.wochenCheck([{ label: 'Montag', plan: 'Brust', uebungen: [{ ex: bank, saetze: 5 }, { ex: butter, saetze: 5 }, { ex: schraeg, saetze: 4 }] }], {});
pruef('14 Brustsätze an einem Tag → Hinweis zum Verteilen', zuviel.punkte.some(p => p.art === 'einheit' && p.mg === 'Brust'), true);

console.log('\n########## 4. Volumenvergleich pro Satz (der alte Fehler) ##########\n');
/* Letzte Einheit 4 Sätze, davor 3 — die Rohsumme steigt, die Leistung je Satz
   nicht. Vorher galt das als Fortschritt bzw. als Einbruch. */
const vier = [s(100, 8), s(100, 7), s(100, 7), s(100, 7)];
const drei = [s(100, 8), s(100, 7), s(100, 7)];
const rVol = C.empfehlung(bank, drei, vier, 6, 8, { sessionSaetze: 3, wochenSaetze: 12 });
pruef('Ein Satz weniger ist kein Leistungseinbruch', rVol.typ, 'plus');

console.log('\n########## 5. Anstrengung zählt am LETZTEN Satz ##########\n');
/* Genau die gemeldete Unstimmigkeit: RPE 8 im frischen ersten Satz reichte für
   den Sprung, obwohl der letzte Satz am Limit lag. */
const rFrueh = C.empfehlung(bank, [s(100, 6, 8), s(100, 6, 9.5), s(100, 6, 9.5)], null, 6, 6);
pruef('RPE 9,5 im letzten Satz → kein Sprung', rFrueh.typ, 'wdh');
const rSpaet = C.empfehlung(bank, [s(100, 6, 8), s(100, 6, 8), s(100, 6, 8)], null, 6, 6);
pruef('RPE 8 auch im letzten Satz → Sprung', rSpaet.typ, 'plus');

console.log('\n########## 6. Periodisierung ##########\n');
const cfg = { aktiv: true, basis: 105, saetze: 4, reps: 4, seit: Date.now() };
const wochen = C.periodWochen(bank, cfg, 1);
pruef('Woche 1 = Basis', wochen[0].kg, 105);
pruef('Woche 2 = ein Steigerungsschritt', wochen[1].kg, 107.5);
pruef('Woche 3 = zwei Schritte (Peak)', wochen[2].kg, 110);
pruef('Woche 4 = ~85 % der Peak-Last', wochen[3].kg, 92.5);
pruef('Woche 1–3 gleiches Schema', wochen[0].saetze + 'x' + wochen[0].reps, '4x4');
pruef('Woche 4 reduziert', wochen[3].saetze + 'x' + wochen[3].reps, '3x3');
pruef('Pause Woche 1 (Brust 180 + 30)', wochen[0].pause, 210);
pruef('Pause Peak-Woche länger', wochen[2].pause, 270);
pruef('Pause Deload kürzer', wochen[3].pause, 150);
pruef('Block 2 beginnt einen Schritt höher', C.periodWochen(bank, cfg, 2)[0].kg, 107.5);

const jetzt = Date.now();
const w1 = C.periodEmpfehlung(bank, { basis: 105, saetze: 4, reps: 4, seit: jetzt }, {}, jetzt);
pruef('Woche 1: vier Sätze à vier Wdh.', schema(w1), '4/4/4/4');
pruef('Woche 1: alle auf 105 kg', lasten(w1), '105/105/105/105');

/* Woche 2 mit vollständig absolvierter Woche 1 → steigt auf 107,5 kg */
const start = jetzt - 8 * TAG;
const erfuellt = { einheiten: [{ ts: start + 2 * TAG, ws: [s(105, 4), s(105, 4), s(105, 4), s(105, 4)] }] };
const w2ok = C.periodEmpfehlung(bank, { basis: 105, saetze: 4, reps: 4, seit: start }, erfuellt, jetzt);
pruef('Woche 2 nach voller Woche 1 → 107,5 kg', lasten(w2ok), '107.5/107.5/107.5/107.5');

/* Dieselbe Woche 2, aber Woche 1 stand nicht → Last bleibt stehen */
const luecke = { einheiten: [{ ts: start + 2 * TAG, ws: [s(105, 4), s(105, 4), s(105, 3), s(105, 2)] }] };
const w2halt = C.periodEmpfehlung(bank, { basis: 105, saetze: 4, reps: 4, seit: start }, luecke, jetzt);
pruef('Woche 2 mit unvollständiger Woche 1 → hält 105 kg', lasten(w2halt), '105/105/105/105');
pruef('… und sagt es auch', w2halt.periode.gehalten, true);

/* Woche 1 ist komplett ausgefallen → auch dann bleibt die Last stehen */
const w2leer = C.periodEmpfehlung(bank, { basis: 105, saetze: 4, reps: 4, seit: start }, { einheiten: [] }, jetzt);
pruef('Woche 2 nach ausgefallener Woche 1 → hält 105 kg', lasten(w2leer), '105/105/105/105');
pruef('… und nennt den Grund', w2leer.grund.indexOf('gab es keine Einheit') >= 0, true);

const w4 = C.periodEmpfehlung(bank, { basis: 105, saetze: 4, reps: 4, seit: jetzt - 22 * TAG }, {}, jetzt);
pruef('Woche 4 ist der Deload', w4.typ + ' ' + schema(w4), 'deload 3/3/3');
const w5 = C.periodEmpfehlung(bank, { basis: 105, saetze: 4, reps: 4, seit: jetzt - 29 * TAG }, {}, jetzt);
pruef('Nach vier Wochen beginnt Block 2', w5.periode.block + '/W' + w5.periode.woche, '2/W1');

console.log(fehler ? '\n' + fehler + ' FEHLER' : '\nAlle Fälle grün');
process.exit(fehler ? 1 : 0);
