/* Bedienung: Passen Knöpfe, Aktionen, Symbole und die Haptik zusammen?
   node test-bedienung.js */
'use strict';
const fs = require('fs');
const path = require('path');
const lies = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const app = lies('app.js');
const html = lies('index.html');
let fehler = 0;
function pruef(was, ist, soll) {
  const ok = JSON.stringify(ist) === JSON.stringify(soll);
  if (!ok) fehler++;
  console.log((ok ? '  ok   ' : '  FEHL ') + was + (ok ? '' : '   ist ' + JSON.stringify(ist) + '   soll ' + JSON.stringify(soll)));
}
function block(anfang, ende) {
  const i = app.indexOf(anfang);
  if (i < 0) throw new Error('nicht gefunden: ' + anfang);
  return app.slice(i, app.indexOf(ende, i) + ende.length);
}

console.log('\n1. Knöpfe und Aktionen');
const aktionen = new Set([...block('const ACTIONS = {', '\n};').matchAll(/^ {2}'?([a-z][\w-]*)'?: /gm)].map(m => m[1]));
const benutzt = new Set([...(app + html).matchAll(/data-action="([a-z][\w-]*)"/g)].map(m => m[1]));
pruef('jede data-action hat einen Handler', [...benutzt].filter(a => !aktionen.has(a)), []);
/* Aktionen, deren Name erst zur Laufzeit entsteht (menueZeile, knopf …), stehen als Zeichenkette im Code. */
const anzahl = a => app.split("'" + a + "'").length - 1;
pruef('jeder Handler ist irgendwo erreichbar', [...aktionen].filter(a => !benutzt.has(a) && anzahl(a) < (app.includes("\n  '" + a + "': ") ? 2 : 1)), []);

console.log('\n2. Haptik');
const tick = [...block('const TICK_AKTIONEN = new Set([', ']);').matchAll(/'([\w-]+)'/g)].map(m => m[1]);
pruef('jede tickende Aktion gibt es', tick.filter(a => !aktionen.has(a)), []);
pruef('keine doppelt eingetragen', tick.filter((a, i) => tick.indexOf(a) !== i), []);
pruef('Blättern, Öffnen und Abbrechen ticken nicht', tick.filter(a => /^(tab|sheet-close|wo-minimieren|.*-home|.*-menu|.*-menue|daten-seite|ueb-open|wo-open)$/.test(a)), []);

/* Der Klick-Weg mit nachgebautem Ereignis: Label → Schalter, wie WebKit ihn schickt. */
const klickCode = block('function aktionAusloesen(el, e) {', '\n}') + '\n' + block('let tickOffen = null;', '\n});');
const lauf = [];
const uhren = [];
let hoerer = null;
new Function('ACTIONS', 'HAPTIK_WEG', 'haptikAn', 'TICK_AKTIONEN', 'Signal', 'document', 'setTimeout', 'showChartTip', 'hideChartTip',
  'let haltenGerade = false, nachtipp = false;' + klickCode + '; document.halten = v => { haltenGerade = v; }; document.nachtipp = v => { nachtipp = v; };')(
  { check: el => lauf.push('check'), step: el => lauf.push('step') }, 'schalter', () => true, new Set(tick), {},
  global.doc = { addEventListener: (t, f) => { if (t === 'click') hoerer = f; } }, f => uhren.push(f), () => { }, () => { });
const knopf = a => ({ dataset: { action: a }, disabled: false, className: 'btn' });
const teil = (k, cls, eltern) => ({ className: cls, parentElement: eltern, closest: q => q === '[data-action]' ? k : null });
const ticke = () => uhren.splice(0).forEach(f => f());
{
  const k = knopf('check'), label = teil(k, 'tick', k), schalter = teil(k, '', label);
  hoerer({ target: label }); hoerer({ target: schalter }); ticke();
  pruef('Label, dann Schalter: Aktion läuft genau einmal', lauf.splice(0), ['check']);
  hoerer({ target: label }); ticke();
  pruef('Schalter-Klick bleibt aus: Aktion läuft trotzdem genau einmal', lauf.splice(0), ['check']);
  hoerer({ target: label }); hoerer({ target: schalter }); hoerer({ target: label }); hoerer({ target: schalter }); ticke();
  pruef('schneller Doppeltipp: zweimal, nicht viermal', lauf.splice(0), ['check', 'check']);
  hoerer({ target: teil(k, 'sym', k) }); ticke();
  pruef('Tipp ohne Tick-Fläche: einmal', lauf.splice(0), ['check']);
  k.disabled = true; hoerer({ target: label }); hoerer({ target: schalter }); ticke();
  pruef('gesperrter Knopf: nichts', lauf.splice(0), []);
  const s = knopf('step'), l2 = teil(s, 'tick', s), i2 = teil(s, '', l2);
  global.doc.halten(true); hoerer({ target: l2 }); hoerer({ target: i2 }); ticke();
  pruef('nach dem Halten zählt das Loslassen nicht', lauf.splice(0), []);
  hoerer({ target: l2 }); hoerer({ target: i2 }); ticke();
  pruef('der nächste Tipp zählt wieder', lauf.splice(0), ['step']);
}

console.log('\n3. Doppeltipp');
{
  const k = knopf('check');
  k.closest = q => (q === '#view, #sheet' ? k : null);           // liegt in der Ansicht
  const ziel = { className: 'btn', parentElement: null, closest: q => q === '[data-action]' ? k : null };
  global.doc.nachtipp(true); hoerer({ target: ziel, isTrusted: true }); ticke();
  pruef('Nachtipp trifft nicht, was inzwischen dort liegt', lauf.splice(0), []);
  k.closest = () => null; hoerer({ target: ziel, isTrusted: true }); ticke();
  pruef('Leisten außerhalb der Ansicht bleiben frei', lauf.splice(0), ['check']);
  global.doc.nachtipp(false);
  /* Was als Nachtipp gilt: gleich nach einem Bildwechsel UND an derselben Stelle. */
  let jetzt = 0, druck = null;
  const lage = new Function('performance', 'document', block('let bildNeu = -1e4;', '\n}, true);') + '\nreturn { neu: () => { bildNeu = performance.now(); }, ist: () => nachtipp };')(
    { now: () => jetzt }, { addEventListener: (t, f) => { druck = f; } });
  const tipp = (x, y, t) => { jetzt = t; druck({ clientX: x, clientY: y }); return lage.ist(); };
  pruef('erster Tipp', tipp(200, 600, 1000), false);
  lage.neu();
  pruef('zweiter Tipp nach 250 ms an derselben Stelle', tipp(204, 597, 1250), true);
  lage.neu();
  pruef('zweiter Tipp nach 250 ms an anderer Stelle', tipp(200, 400, 1500), false);
  pruef('ohne Bildwechsel zählt jeder Tipp', tipp(200, 400, 2100), false);
}

console.log('\n4. Symbole');
const icons = lies('icons.js');
const symbole = [...icons.slice(icons.indexOf('const SYM')).matchAll(/^\s+([a-z]+): '/gm)].map(m => m[1]);
pruef('es gibt Symbole', symbole.length > 20, true);
pruef('jedes gerufene Symbol ist gezeichnet', [...new Set([...app.matchAll(/Icons\.sym\('([a-z]+)'/g)].map(m => m[1]))].filter(n => !symbole.includes(n)), []);

console.log('\n5. Datumstexte von Hand');
{
  const d = new Function(block("const WOCHENTAG = ['So.'", '\nfunction todayStr').replace(/\nfunction todayStr$/, '') +
    '\nreturn { lang: fmtDatumLang, kurz: fmtDatumKurz, tag: fmtTag, uhr: fmtUhrzeit, monat: fmtMonat };')();
  const intl = {
    lang: { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }, kurz: { day: '2-digit', month: '2-digit' },
    tag: { weekday: 'short', day: 'numeric' }, uhr: { hour: '2-digit', minute: '2-digit' }, monat: { month: 'long', year: 'numeric' }
  };
  for (const k in intl) {
    const muster = new Intl.DateTimeFormat('de-DE', intl[k]), anders = [];
    for (let ms = Date.UTC(2024, 0, 1); ms < Date.UTC(2029, 0, 1); ms += 11 * 3600e3 + 13 * 60e3) if (d[k](ms) !== muster.format(ms)) anders.push(d[k](ms));
    pruef(k + ' wie Intl de-DE, fünf Jahre lang (' + d[k](Date.UTC(2026, 11, 28, 6, 10)) + ')', anders.slice(0, 3), []);
  }
  pruef('kaputter Zeitstempel ergibt einen Strich', [d.lang(NaN), d.kurz(undefined)], ['–', '–']);
}

console.log('\n6. Speicher');
{
  /* Speicher wie in Safari: doppelt gezählt, sobald ein Zeichen außerhalb von Latin-1 vorkommt. */
  const fach = {}, platz = 400;
  const window = { localStorage: {
    getItem: k => (k in fach ? fach[k] : null), removeItem: k => { delete fach[k]; },
    setItem(k, v) { if (v.length * (/[\u0100-\uffff]/.test(v) ? 2 : 1) > platz) throw new Error('QuotaExceededError'); fach[k] = v; }
  } };
  const speicher = new Function('window', block('const schmal = ', ';\n') + block('const localStorage = {', '\n};') + '\nreturn { schmal, localStorage };')(window);
  const stand = n => ({ notiz: 'Griff „eng“, Ellbogen 45° – langsam 💪', saetze: 'x'.repeat(n) });
  const schreib = n => { speicher.localStorage.setItem('k', JSON.stringify(stand(n))); return fach.k; };
  pruef('passt es, bleibt der Text, wie er ist', schreib(20), JSON.stringify(stand(20)));
  const eng = schreib(250);
  pruef('passt es nicht, wird schmal geschrieben', /^[\x00-\xff]*$/.test(eng), true);
  pruef('und kommt gelesen genauso zurück', JSON.parse(speicher.localStorage.getItem('k')), stand(250));
  let voll = false; try { schreib(500); } catch (e) { voll = true; }
  pruef('ist wirklich kein Platz, kommt der Fehler an und der alte Stand bleibt', [voll, fach.k === eng], [true, true]);

  const nachsehen = new Function('localStorage', 'schmal', 'LS_KEY', 'marke', 'let readOnly = false, storageOk = true, speicherVoll = false;' +
    block('function speicherPruefen(marke) {', '\n}') + '\nspeicherPruefen(marke); return speicherVoll;');
  pruef('Marke steht schmal im Speicher: nicht voll', nachsehen(speicher.localStorage, speicher.schmal, 'k', '„eng“'), false);
  pruef('Marke fehlt: voll', nachsehen(speicher.localStorage, speicher.schmal, 'k', '„weit“'), true);
}

console.log('\n7. Satznamen');
{
  const satzName = new Function(block('function satzName(wex, si) {', '\n}') + '\nreturn satzName;')();
  const wex = { sets: [{ warmup: true }, { warmup: true }, {}, {}, { warmup: true }, {}] };
  pruef('Aufwärmsätze zählen nicht mit', wex.sets.map((s, i) => satzName(wex, i)), ['Aufwärmsatz', 'Aufwärmsatz', 'Satz 1', 'Satz 2', 'Aufwärmsatz', 'Satz 3']);
}

console.log('\n8. Übungssuche');
{
  const trifft = new Function(block('function sucheTrifft(e, q) {', '\n}') + '\nreturn sucheTrifft;')();
  const e = { name: 'Kurzhantel-Schrägbankdrücken', mg: 'Brust', eq: 'Kurzhantel' };
  pruef('leer, Teilwort, zwei Wörter in beliebiger Folge, Gruppe, Gerät', ['', 'schräg', 'Schräg kurz ', 'BRUST', 'kurzhantel'].map(q => trifft(e, q)), [true, true, true, true, true]);
  pruef('ein Wort passt nicht: kein Treffer', trifft(e, 'schräg lang'), false);
}

console.log(fehler ? '\n' + fehler + ' FEHLER' : '\nAlles grün');
process.exit(fehler ? 1 : 0);
