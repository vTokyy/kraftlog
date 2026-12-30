/* Testet die Brücke zur Mac-App „Coach":
   1. App: Pakete enthalten nur Neues, Geändertes und Gelöschtes, die Vorgaben kommen
      aus dem Coach, und ein laufendes Training bleibt unangetastet.
   2. Worker: Schlüssel, Trainings, Essensplan, Haken (jüngster gewinnt) und der
      MCP-Connector in der aktuellen und der älteren Protokollfassung.
   Die Worker-Teile laufen direkt in Node mit einem nachgebauten Durable Object. */
const fs = require('fs');
global.window = {};
require(__dirname + '/coach.js');
const Coach = global.window.KraftlogCoach;
const src = fs.readFileSync(__dirname + '/app.js', 'utf8');

let fehler = 0, zahl = 0;
function t(titel, ist, erw) {
  const ok = JSON.stringify(ist) === JSON.stringify(erw);
  zahl++;
  if (!ok) fehler++;
  console.log((ok ? '  ok   ' : '  FEHL ') + titel + (ok ? '' : '   → ' + JSON.stringify(ist) + '   ERWARTET ' + JSON.stringify(erw)));
}

/* ---------- 1. App ---------- */
function hol(name) {
  const m = src.match(new RegExp('function ' + name + '\\([^)]*\\) \\{[\\s\\S]*?\\n\\}'));
  if (!m) { console.error('FEHLER: ' + name + ' nicht in app.js gefunden'); process.exit(1); }
  return m[0];
}
const namen = ['neeleAn', 'pauseDelta', 'schritt1Fuer', 'coachEx', 'kgSchritt', 'schrittFrageOffen', 'pauseStandard', 'restTarget',
  'isDone', 'workingSets', 'sessionsFor', 'lastSessionFor', 'periodFuer', 'periodWoche', 'rehaFuer', 'rehaAktiveGruppen', 'rehaExAktiv',
  'rehaSessions', 'rehaWerte', 'rehaTutWocheSek', 'rehaMorgenOffen', 'repRangeText', 'coachKontext', 'kraftzielUebungen', 'blockLage', 'plusJuengst', 'coachPlan',
  'progressionFor', 'wochenplanTage', 'wochenplanVolumen', 'satzVorgabe', 'buildWoExercise',
  'startOfDay', 'trainerAbdruck', 'trainerWorkout', 'trainerTermin', 'trainerVorgaben', 'trainerPlan', 'trainerPaket'];
const EX = {
  bank:   { id: 'bank', name: 'Bankdrücken', mg: 'Brust', eq: 'Langhantel', compound: true },
  presse: { id: 'presse', name: 'Beinpresse', mg: 'Beine', eq: 'Maschine', compound: true },
  sprung: { id: 'sprung', name: 'Box Jumps', mg: 'Beine', eq: 'Körpergewicht', compound: true, hint: 'Sprünge' }
};
let S;
const A = new Function('Coach', 'getS', 'EX',
  'const S = new Proxy({}, { get: (_, k) => getS()[k], set: (_, k, v) => { getS()[k] = v; return true; } });\n' +
  'const TAG_MS = 86400000; const MGS = Object.keys(Coach.VOLUMEN);\n' +
  "const WP_TAGE = ['mo','di','mi','do','fr','sa','so'];\n" +
  "const WP_LABEL = { mo:'Montag', di:'Dienstag', mi:'Mittwoch', do:'Donnerstag', fr:'Freitag', sa:'Samstag', so:'Sonntag' };\n" +
  'const allExercises = () => Object.keys(EX).map(k => EX[k]); const exById = id => EX[id];\n' +
  'const fmtMinSek = x => String(x); const fmtKg = x => String(x);\n' +
  "const todayStr = d => { d = d || new Date(); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };\n" +
  'const weekStartMs = () => Date.now() - 3 * TAG_MS;\n' +
  'function restDefault() { return 180; }\n' +
  namen.map(hol).join('\n') + '\nreturn { trainerPaket, trainerPlan, trainerAbdruck };')(Coach, () => S, EX);
const TAG = 86400000, jetzt = Date.now();
const satz = (kg, reps, warmup) => ({ kg, reps, rpe: null, warmup: !!warmup, done: true, doneAt: 1, restSec: 180 });
const training = (id, vorTagen, exId, saetze) => ({ id, templateId: 't1', name: 'Push', startedAt: jetzt - vorTagen * TAG, finishedAt: jetzt - vorTagen * TAG + 3600000, notiz: '',
  exercises: [{ exId, repMin: 5, repMax: 8, notiz: '', sets: saetze }] });
S = {
  settings: { coach: true, neele: false, strava: {}, restCompound: 180, restIsolation: 150, trainer: { an: true, stand: {}, planStand: '' } },
  exerciseSettings: { sprung: { notiz: 'Stufe 2' } }, customExercises: [], bodyweight: [{ date: '2026-12-01', kg: 80 }],
  templates: [
    { id: 't1', name: 'Push', exercises: [{ exId: 'bank', restSec: null, sets: [{ warmup: true, kg: 40, reps: 8 }, { reps: 6 }, { reps: 6 }] }] },
    { id: 't2', name: 'Legs', exercises: [{ exId: 'sprung', restSec: 90, sets: [{ reps: 5 }, { reps: 5 }] }] },
    { id: 't3', name: 'Alt', exercises: [] }],
  wochenplan: { mo: 't1', do: 't1', fr: 't2', sa: 'gibtsnicht' },
  workouts: [training('w1', 9, 'bank', [satz(100, 6), satz(100, 6)]), training('w2', 2, 'bank', [satz(40, 8, true), satz(100, 7), satz(100, 7)])],
  activeWorkout: null, reha: { Beine: { aktiv: true, seit: 1, stufe: 2, stufeSeit: 1, basis: 1 } },
  rehaLog: [{ ts: jetzt - TAG, mg: 'Beine', typ: 'uebung', wert: 3, exId: 'presse' }]
};
const quittieren = p => { Object.assign(S.settings.trainer.stand, p.neu); p.daten.geloescht.forEach(id => delete S.settings.trainer.stand[id]); if (p.daten.kraftlog) S.settings.trainer.planStand = p.planStand; };

console.log('\nApp: Pakete');
let p = A.trainerPaket(25);
t('beim ersten Mal alles', [p.daten.workouts.map(w => w.id), p.daten.geloescht], [['w1', 'w2'], []]);
t('Übungsname reist mit', p.daten.workouts[0].exercises[0].name, 'Bankdrücken');
t('Paketgröße wird eingehalten', A.trainerPaket(1).daten.workouts.length, 1);
t('Körpergewicht bleibt auf dem Gerät', JSON.stringify(p.daten).includes('bodyweight') || JSON.stringify(p.daten).includes('"kg":80'), false);
const k = p.daten.kraftlog;
t('Wochenplan ohne tote Verweise', k.wochenplan, { mo: 't1', do: 't1', fr: 't2' });
t('nur eingeplante Pläne, jeder einmal', k.plaene.map(x => x.name), ['Push', 'Legs']);
t('Aufwärmsatz bleibt, Arbeitssätze haben Gewicht', [k.plaene[0].uebungen[0].saetze[0], k.plaene[0].uebungen[0].saetze.slice(1).every(s => s.kg >= 97.5 && s.reps > 0)], [{ kg: 40, reps: 8, warmup: true }, true]);
t('Ansage des Coaches ist dabei', k.plaene[0].uebungen[0].ansage.length > 0, true);
t('Sprünge: Notiz und eigene Pause', [k.plaene[1].uebungen[0].notiz, k.plaene[1].uebungen[0].pause, k.plaene[1].uebungen[0].einheit], ['Stufe 2', 90, 'Sprünge']);
t('Knie: Verlauf und offener Morgen-Check', [k.reha[0].mg, k.reha[0].basis, k.reha[0].morgenOffen, k.reha[0].verlauf[0].schmerz, k.reha[0].verlauf[0].morgen], ['Beine', 1, true, 3, null]);
quittieren(p);
t('danach nichts mehr', A.trainerPaket(25), null);
S.workouts[1].exercises[0].sets[1].reps = 8;
p = A.trainerPaket(25, true);
t('Bearbeitetes geht noch einmal raus', p.daten.workouts.map(w => w.id), ['w2']);
t('ohne Plan im Folgepaket', 'kraftlog' in p.daten, false);
quittieren(p);
S.workouts.shift();
p = A.trainerPaket(25, true);
t('Gelöschtes wird gemeldet', [p.daten.workouts.length, p.daten.geloescht], [0, ['w1']]);
S.activeWorkout = { id: 'echt', exercises: [] };
A.trainerPlan();
t('laufendes Training bleibt unangetastet', S.activeWorkout.id, 'echt');
S.activeWorkout = null;

/* Kraftblock: Vorgegeben wird für den Tag, an dem der Plan wieder dran ist, nicht für heute. */
const heute0 = new Date(), wt = (heute0.getDay() + 6) % 7;
const block = { aktiv: true, basis: 100, saetze: 4, reps: 4, seit: new Date(heute0.getFullYear(), heute0.getMonth(), heute0.getDate() - wt - 14).getTime() };   // heute läuft Woche 3
S.exerciseSettings.bank = { periode: block };
S.wochenplan = { [['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'][wt]]: 't1' };
const vorgabe = () => { const u = A.trainerPlan().plaene[0].uebungen[0]; return [u.saetze.find(s => !s.warmup).kg, u.pause]; };
const wochen = Coach.periodWochen(EX.bank, block, 1);
const dieseWoche = vorgabe();
t('Training heute steht aus: Last und Pause dieser Woche', [dieseWoche[0] > wochen[3].kg, dieseWoche[1]], [true, wochen[2].pause]);
S.workouts.push(training('heute', 0, 'bank', [satz(100, 4)]));
t('Training heute erledigt: schon die Entlastungswoche', vorgabe(), [wochen[3].kg, wochen[3].pause]);

/* ---------- 2. Worker ---------- */
class Lager {   // die benutzten Teile von state.storage, mit deren Grenzen
  constructor() { this.m = new Map(); }
  async get(k) { return structuredClone(this.m.get(k)); }
  async put(k, v) {
    const e = typeof k === 'string' ? [[k, v]] : Object.entries(k);
    if (e.length > 128) throw new Error('mehr als 128 Schlüssel');
    e.forEach(([a, b]) => this.m.set(a, structuredClone(b)));
  }
  async delete(k) { if (k.length > 128) throw new Error('mehr als 128 Schlüssel'); k.forEach(x => this.m.delete(x)); }
  async list(o) {
    let e = [...this.m].filter(([a]) => a.startsWith(o.prefix || '') && (!o.end || a < o.end)).sort((a, b) => a[0] < b[0] ? -1 : 1);
    if (o.limit) e = e.slice(0, o.limit);
    return new Map(structuredClone(e));
  }
}
(async () => {
  const { default: worker, TrainerSpeicher } = await import(__dirname + '/worker/src/index.js');
  const { berlinDatum, wochentag } = await import(__dirname + '/worker/src/trainer.js');
  const lager = new Lager(), dose = new TrainerSpeicher({ storage: lager });
  const env = { KRAFTLOG_KEY: 'app-key', MCP_KEY: 'mcp-key', TRAINER: { idFromName: n => n, get: () => ({ fetch: (u, o) => dose.fetch(new Request(u, o)) }) } };
  const ruf = async (weg, pfad, body, kopf, e) => {
    const r = await worker.fetch(new Request('https://x.workers.dev' + pfad, { method: weg, headers: Object.assign({ 'X-Kraftlog-Key': 'app-key' }, kopf), body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) }), e || env);
    const text = await r.text();
    return { s: r.status, d: text ? JSON.parse(text) : null, h: r.headers };
  };

  console.log('\nWorker: Zugang');
  t('ohne Schlüssel 401', (await ruf('GET', '/trainer/workouts', undefined, { 'X-Kraftlog-Key': 'falsch' })).s, 401);
  t('Connector-Schlüssel öffnet die Trainer-Routen nicht', (await ruf('GET', '/trainer/workouts', undefined, { 'X-Kraftlog-Key': 'mcp-key', Authorization: 'Bearer mcp-key' })).s, 401);
  t('Preflight erlaubt PUT', (await worker.fetch(new Request('https://x/trainer/essen', { method: 'OPTIONS' }), env)).headers.get('Access-Control-Allow-Methods').includes('PUT'), true);
  t('Bestehendes antwortet weiter', (await ruf('GET', '/')).d.funktionen, ['strava', 'push', 'trainer']);
  t('unbekannter Pfad', (await ruf('GET', '/trainer/gibtsnicht')).s, 404);

  console.log('\nWorker: Trainings');
  const w = (id, name) => ({ id, name, startedAt: 1, exercises: [] });
  let r = await ruf('POST', '/trainer/workouts', { workouts: [w('w1', 'A'), w('w2', 'B')], kraftlog: { wochenplan: { mo: 't1' } } });
  t('speichern', [r.s, r.d.anzahl], [200, 2]);
  r = await ruf('GET', '/trainer/workouts?seit=0');
  const s1 = r.d.stand;
  t('alles holen', [r.d.workouts.length, r.d.kraftlog.wochenplan.mo], [2, 't1']);
  t('danach leer', (await ruf('GET', '/trainer/workouts?seit=' + s1)).d, { workouts: [], geloescht: [], stand: s1 });
  await ruf('POST', '/trainer/workouts', { workouts: [w('w2', 'B neu')], geloescht: ['w1'] });
  r = await ruf('GET', '/trainer/workouts?seit=' + s1);
  t('nur Geändertes und Gelöschtes', [r.d.workouts.map(x => x.name), r.d.geloescht, 'kraftlog' in r.d], [['B neu'], ['w1'], false]);
  t('100 Trainings auf einmal', (await ruf('POST', '/trainer/workouts', { workouts: Array.from({ length: 100 }, (_, i) => w('x' + i, 'X')) })).s, 200);
  t('101 abgelehnt', (await ruf('POST', '/trainer/workouts', { workouts: Array.from({ length: 101 }, (_, i) => w('x' + i, 'X')) })).s, 400);
  t('kaputtes JSON', (await ruf('POST', '/trainer/workouts', '{')).s, 400);
  t('falsche Form', (await ruf('POST', '/trainer/workouts', { workouts: [{ id: 5 }] })).s, 400);

  console.log('\nWorker: Essen und Haken');
  const heute = berlinDatum(Date.now());
  t('Datum in deutscher Zeit', [berlinDatum(Date.UTC(2026, 11, 28, 23, 30)), berlinDatum(Date.UTC(2026, 6, 1, 21, 59)), wochentag('2026-12-28')], ['2026-12-29', '2026-07-01', 'Montag']);
  const plan = { tage: { [wochentag(heute)]: [{ id: 'fr', name: 'Porridge', zeit: '07:00', art: 'Frühstück', kcal: 900, protein: 40, zutaten: [], schritte: [] }, { id: 'ab', name: 'Curry' }, { id: 'topf', name: 'Chili', kochen: true, fuer: 'Für morgen' }] } };
  t('Plan schicken', (await ruf('PUT', '/trainer/essen', plan)).s, 200);
  const h = (gegessen, ts, datum) => ({ haken: [{ datum: datum || heute, mahlzeit: 'fr', gegessen, ts }] });
  t('Haken setzen', (await ruf('POST', '/trainer/haken', h(true, 2000))).d.uebernommen, 1);
  t('älterer verliert', (await ruf('POST', '/trainer/haken', h(false, 1000))).d.uebernommen, 0);
  t('derselbe noch einmal zählt nicht', (await ruf('POST', '/trainer/haken', h(true, 2000))).d.uebernommen, 0);
  await ruf('POST', '/trainer/haken', h(false, 2000));
  t('gleicher Zeitpunkt: der zuletzt gemeldete gilt', (await ruf('POST', '/trainer/haken', h(true, 2000))).d.uebernommen, 1);
  r = await ruf('GET', '/trainer/haken?seit=0');
  t('Haken holen', r.d.haken, [{ datum: heute, mahlzeit: 'fr', gegessen: true, ts: 2000 }]);
  t('danach leer', (await ruf('GET', '/trainer/haken?seit=' + r.d.stand)).d.haken, []);
  await ruf('POST', '/trainer/haken', h(true, Date.now() + 9e9));
  t('vorgehende Uhr gewinnt nicht für immer', (await ruf('GET', '/trainer/haken?seit=0')).d.haken[0].ts <= Date.now() + 60000, true);
  t('erfundenes Datum', (await ruf('POST', '/trainer/haken', h(true, 1, '2026-02-31'))).s, 400);
  await ruf('POST', '/trainer/haken', h(true, 5, '2020-01-01'));
  t('Altes wird aufgeräumt', [...lager.m.keys()].some(x => x.startsWith('h:2020')), false);

  console.log('\nConnector');
  const NEU = '2026-07-28';
  const alt = (methode, params, id) => ruf('POST', '/mcp', { jsonrpc: '2.0', id: id === undefined ? 1 : id, method: methode, params }, { 'X-Kraftlog-Key': '', Authorization: 'Bearer mcp-key' });
  const neu = (methode, params, kopf) => ruf('POST', '/mcp', { jsonrpc: '2.0', id: 1, method: methode, params: Object.assign({ _meta: { 'io.modelcontextprotocol/protocolVersion': NEU } }, params) },
    Object.assign({ Authorization: 'Bearer mcp-key', 'MCP-Protocol-Version': NEU, 'Mcp-Method': methode }, params && params.name ? { 'Mcp-Name': params.name } : {}, kopf));
  t('ohne Schlüssel 401', (await ruf('POST', '/mcp', {}, { Authorization: '' })).s, 401);
  t('App-Schlüssel öffnet den Connector nicht', (await ruf('POST', '/mcp', {}, { Authorization: 'Bearer app-key' })).s, 401);
  t('ohne Secret aus', (await ruf('POST', '/mcp', {}, { Authorization: 'Bearer undefined' }, Object.assign({}, env, { MCP_KEY: undefined }))).s, 503);
  t('fremde Herkunft', (await neu('tools/list', {}, { Origin: 'https://boese.example' })).s, 403);
  t('Suche nach OAuth: gibt es nicht', (await ruf('GET', '/.well-known/oauth-protected-resource/mcp', undefined, { 'X-Kraftlog-Key': '' })).s, 404);
  t('GET nicht erlaubt', (await ruf('GET', '/mcp', undefined, { Authorization: 'Bearer mcp-key' })).s, 405);
  t('alt: initialize', (await alt('initialize', { protocolVersion: '2025-06-18' })).d.result.protocolVersion, '2025-06-18');
  t('alt: unbekannte Version bekommt die jüngste alte', (await alt('initialize', { protocolVersion: '1999-01-01' })).d.result.protocolVersion, '2025-11-25');
  r = await ruf('POST', '/mcp', { jsonrpc: '2.0', method: 'notifications/initialized' }, { Authorization: 'Bearer mcp-key' });
  t('Mitteilung: 202 ohne Inhalt', [r.s, r.d], [202, null]);
  t('alt: Werkzeuge ohne neue Felder', [(await alt('tools/list')).d.result.tools.map(x => x.name), (await alt('tools/list')).d.result.resultType], [['essen_heute', 'gericht_abhaken'], undefined]);
  r = await neu('server/discover');
  t('neu: discover', [r.d.result.resultType, r.d.result.supportedVersions[0], r.d.result.ttlMs > 0, r.d.result.cacheScope], ['complete', NEU, true, 'private']);
  t('neu: Kopf passt nicht', [(r = await neu('tools/list', {}, { 'Mcp-Method': 'tools/call' })).s, r.d.error.code], [400, -32020]);
  r = await ruf('POST', '/mcp', { jsonrpc: '2.0', id: 1, method: 'tools/list', params: { _meta: { 'io.modelcontextprotocol/protocolVersion': '2099-01-01' } } }, { Authorization: 'Bearer mcp-key', 'MCP-Protocol-Version': '2099-01-01', 'Mcp-Method': 'tools/list' });
  t('neu: fremde Version', [r.s, r.d.error.code, r.d.error.data.requested], [400, -32022, '2099-01-01']);
  t('neu: unbekannte Methode', [(r = await neu('gibt/es/nicht')).s, r.d.error.code], [404, -32601]);
  r = await neu('tools/call', { name: 'essen_heute', arguments: {} });
  t('Tag lesen', [r.d.result.structuredContent.datum, r.d.result.structuredContent.gerichte.map(g => [g.id, g.gegessen, !!g.kochen])], [heute, [['fr', true, false], ['ab', false, false], ['topf', false, true]]]);
  t('keine Trainings im Connector', /exercises|startedAt|schmerz/.test(JSON.stringify(r.d)), false);
  r = await alt('tools/call', { name: 'gericht_abhaken', arguments: { mahlzeit: 'ab', gegessen: true } });
  t('abhaken antwortet mit dem Tag', r.d.result.structuredContent.gerichte.map(g => g.gegessen), [true, true, false]);
  t('Mac sieht den Haken', (await ruf('GET', '/trainer/haken?seit=0')).d.haken.some(x => x.mahlzeit === 'ab' && x.gegessen), true);
  await alt('tools/call', { name: 'gericht_abhaken', arguments: { mahlzeit: 'ab', gegessen: false } });
  t('Haken zurücknehmen', (await alt('tools/call', { name: 'essen_heute', arguments: {} })).d.result.structuredContent.gerichte[1].gegessen, false);
  t('fremdes Gericht', (await alt('tools/call', { name: 'gericht_abhaken', arguments: { mahlzeit: 'xx', gegessen: true } })).d.result.isError, true);
  r = await alt('tools/call', { name: 'gericht_abhaken', arguments: { mahlzeit: 'topf', gegessen: true } });
  t('was nur gekocht wird, lässt sich nicht abhaken', [r.d.result.isError, /nur gekocht/.test(r.d.result.content[0].text), (await ruf('GET', '/trainer/haken?seit=0')).d.haken.some(x => x.mahlzeit === 'topf')], [true, true, false]);
  const morgen = berlinDatum(Date.now() + 864e5), ohne = lager.m.get('essen:' + wochentag(morgen)); lager.m.delete('essen:' + wochentag(morgen));
  t('ohne Plan', /noch kein Essensplan/.test((await alt('tools/call', { name: 'gericht_abhaken', arguments: { datum: morgen, mahlzeit: 'ab', gegessen: true } })).d.result.content[0].text), true);
  lager.m.set('essen:' + wochentag(morgen), ohne);
  t('falsches Datum', (await alt('tools/call', { name: 'essen_heute', arguments: { datum: 'morgen' } })).d.result.isError, true);
  t('unbekanntes Werkzeug', (await alt('tools/call', { name: 'loeschen' })).d.error.code, -32602);

  console.log(fehler ? '\n' + fehler + ' von ' + zahl + ' FEHLGESCHLAGEN' : '\nAlle ' + zahl + ' Prüfungen bestanden');
  process.exit(fehler ? 1 : 0);
})();
