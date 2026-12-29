/* ===== Trainer-Ablage: Brücke zwischen Kraftlog, der Mac-App „Coach" und Claude =====
 *
 *   Kraftlog  → POST /trainer/workouts   beendete Trainings, Wochenplan mit Vorgaben, Knie-Werte
 *   Coach     → GET  /trainer/workouts   holt nur, was seit dem letzten Mal neu ist
 *   Coach     → PUT  /trainer/essen      Wochenplan Essen (nur Gerichte und Rezepte)
 *   Coach    ⇄ GET/POST /trainer/haken   welches Essen abgehakt ist, in beide Richtungen
 *   Claude    → POST /mcp                Connector fürs iPhone-Widget, NUR Essensplan und Haken
 *
 * Die /trainer-Routen hängen am selben Zugangsschlüssel wie der Rest (X-Kraftlog-Key).
 * /mcp hat bewusst einen EIGENEN Schlüssel (Secret MCP_KEY): Er liegt bei Claude, und wer ihn
 * hat, kommt trotzdem nicht an Trainings, Knie-Werte oder Strava. Ohne gesetztes Secret ist
 * der Endpunkt aus (503).
 *
 * Ein einziges Durable Object („haupt") hält alles. Es arbeitet Anfragen nacheinander ab,
 * deshalb braucht das Zusammenführen der Haken keine Sperren.
 */

const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const TAG_MS = 86400000;
const GRENZE = { koerper: 1500000, workouts: 100, haken: 400 };

function json(obj, status, kopf) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, kopf || {}),
  });
}
class Eingabefehler extends Error { }
function verlange(ok, text) { if (!ok) throw new Eingabefehler(text); }

async function koerper(request) {
  const text = await request.text();
  verlange(text.length <= GRENZE.koerper, 'Zu viele Daten auf einmal');
  let d;
  try { d = JSON.parse(text); } catch (e) { throw new Eingabefehler('Kein gültiges JSON'); }
  verlange(d && typeof d === 'object' && !Array.isArray(d), 'Ein Objekt wird erwartet');
  return d;
}

/* Datum in deutscher Zeit: Der Worker läuft in UTC, kurz nach Mitternacht wäre sonst gestern. */
export function berlinDatum(ms) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
}
function istDatum(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T12:00:00Z');
  return !isNaN(d) && d.toISOString().slice(0, 10) === s;
}
export function wochentag(datum) { return TAGE[(new Date(datum + 'T12:00:00Z').getUTCDay() + 6) % 7]; }
function istId(s) { return typeof s === 'string' && s.length > 0 && s.length <= 80; }

/* ---------- Durable Object ---------- */
export class TrainerSpeicher {
  constructor(state) { this.lager = state.storage; }

  /* Streng steigende Empfangszeit. „Alles seit X" verpasst dadurch nie etwas, auch wenn zwei
     Meldungen in derselben Millisekunde ankommen oder ein Gerät eine falsche Uhr hat. */
  async marke(art) {
    const m = Math.max(Date.now(), ((await this.lager.get('stand:' + art)) || 0) + 1);
    await this.lager.put('stand:' + art, m);
    return m;
  }
  /* Höchstens 128 Einträge je Schreibvorgang (Grenze der Durable Objects). */
  async schreiben(eintraege) {
    const alle = Object.entries(eintraege);
    for (let i = 0; i < alle.length; i += 100) await this.lager.put(Object.fromEntries(alle.slice(i, i + 100)));
  }

  async fetch(request) {
    const url = new URL(request.url);
    try {
      const weg = request.method + ' ' + url.pathname;
      const seit = Number(url.searchParams.get('seit')) || 0;
      if (weg === 'POST /workouts') return json(await this.workoutsNehmen(await koerper(request)));
      if (weg === 'GET /workouts') return json(await this.workoutsGeben(seit));
      if (weg === 'PUT /essen') return json(await this.essenNehmen(await koerper(request)));
      if (weg === 'POST /haken') return json(await this.hakenNehmen(await koerper(request)));
      if (weg === 'GET /haken') return json(await this.hakenGeben(seit));
      if (weg === 'GET /tag') return json(await this.tag(url.searchParams.get('datum')));
      return json({ message: 'unbekannter Pfad' }, 404);
    } catch (e) {
      if (e instanceof Eingabefehler) return json({ message: e.message }, 400);
      throw e;
    }
  }

  async workoutsNehmen(d) {
    const w = d.workouts || [], weg = d.geloescht || [];
    verlange(Array.isArray(w) && w.length <= GRENZE.workouts, 'workouts: höchstens ' + GRENZE.workouts + ' je Anfrage');
    verlange(w.every(x => x && istId(x.id) && Number.isFinite(x.startedAt) && Array.isArray(x.exercises)), 'workouts: id, startedAt und exercises fehlen');
    verlange(Array.isArray(weg) && weg.length <= 500 && weg.every(istId), 'geloescht: Liste von Kennungen erwartet');
    const ein = await this.marke('w'), neu = {};
    w.forEach(x => { neu['w:' + x.id] = { ein, w: x }; });
    /* Gelöschtes bleibt als Vermerk stehen, sonst erfährt der Coach nie davon. */
    weg.forEach(id => { neu['w:' + id] = { ein, weg: true }; });
    if (d.kraftlog !== undefined) {
      verlange(d.kraftlog && typeof d.kraftlog === 'object', 'kraftlog: Objekt erwartet');
      neu.kraftlog = { ein, d: d.kraftlog };
    }
    await this.schreiben(neu);
    return { ok: true, anzahl: w.length, stand: ein };
  }
  async workoutsGeben(seit) {
    const stand = (await this.lager.get('stand:w')) || 0;
    if (seit >= stand) return { workouts: [], geloescht: [], stand };   // der Normalfall, ein einziger Lesezugriff
    const workouts = [], geloescht = [];
    for (const [k, e] of await this.lager.list({ prefix: 'w:' })) {
      if (e.ein > seit) { if (e.weg) geloescht.push(k.slice(2)); else workouts.push(e.w); }
    }
    const k = await this.lager.get('kraftlog');
    return Object.assign({ workouts, geloescht, stand }, k && k.ein > seit ? { kraftlog: k.d } : {});
  }

  async essenNehmen(d) {
    verlange(d.tage && typeof d.tage === 'object', 'tage fehlt');
    const eintraege = {};
    for (const t of TAGE) {
      const liste = d.tage[t] || [];
      verlange(Array.isArray(liste) && liste.length <= 20 && liste.every(m => m && istId(m.id) && typeof m.name === 'string'), t + ': Mahlzeiten mit id und name erwartet');
      eintraege['essen:' + t] = liste;
    }
    await this.schreiben(eintraege);
    return { ok: true };
  }

  async hakenNehmen(d) {
    const h = d.haken;
    verlange(Array.isArray(h) && h.length <= GRENZE.haken, 'haken: Liste mit höchstens ' + GRENZE.haken + ' Einträgen erwartet');
    verlange(h.every(x => x && istDatum(x.datum) && istId(x.mahlzeit) && typeof x.gegessen === 'boolean' && Number.isFinite(x.ts)), 'haken: datum, mahlzeit, gegessen und ts erwartet');
    let ein = null, neu = {};
    for (const x of h) {
      const k = 'h:' + x.datum + '|' + x.mahlzeit;
      /* Der jüngere Haken gewinnt. Eine vorgehende Uhr darf nicht für immer gewinnen. */
      const ts = Math.min(Math.round(x.ts), Date.now() + 60000);
      const alt = neu[k] || await this.lager.get(k);
      if (alt && (alt.ts > ts || (alt.ts === ts && alt.gegessen === x.gegessen))) continue;
      if (ein === null) ein = await this.marke('h');
      neu[k] = { ein, datum: x.datum, mahlzeit: x.mahlzeit, gegessen: x.gegessen, ts };
    }
    if (ein !== null) {
      await this.schreiben(neu);
      await this.aufraeumen();
    }
    return { ok: true, uebernommen: Object.keys(neu).length };
  }
  async hakenGeben(seit) {
    const stand = (await this.lager.get('stand:h')) || 0;
    if (seit >= stand) return { haken: [], stand };
    const haken = [];
    for (const e of (await this.lager.list({ prefix: 'h:' })).values()) {
      if (e.ein > seit) haken.push({ datum: e.datum, mahlzeit: e.mahlzeit, gegessen: e.gegessen, ts: e.ts });
    }
    return { haken, stand };
  }
  /* Die Mac-App führt die Historie. Hier reichen fünf Wochen. */
  async aufraeumen() {
    const grenze = 'h:' + berlinDatum(Date.now() - 35 * TAG_MS);
    const alt = [...(await this.lager.list({ prefix: 'h:', end: grenze, limit: 100 })).keys()];
    if (alt.length) await this.lager.delete(alt);
  }

  async tag(datum) {
    datum = datum || berlinDatum(Date.now());
    verlange(istDatum(datum), 'datum: JJJJ-MM-TT erwartet');
    const w = wochentag(datum), liste = await this.lager.get('essen:' + w);
    const haken = await this.lager.list({ prefix: 'h:' + datum + '|' });
    return {
      datum, wochentag: w, geladen: !!liste,
      gerichte: (liste || []).map(m => Object.assign({}, m, { gegessen: !!(haken.get('h:' + datum + '|' + m.id) || {}).gegessen })),
    };
  }
}

function speicher(env) { return env.TRAINER.get(env.TRAINER.idFromName('haupt')); }

/* Leitet /trainer/… an das Durable Object weiter. Schlüssel und Rate Limit hat der Router schon geprüft. */
export async function trainerRoute(request, env, url, cors) {
  if (!env.TRAINER) return json({ message: 'Trainer-Ablage ist nicht eingerichtet' }, 503, cors);
  const r = await speicher(env).fetch('https://do' + url.pathname.slice('/trainer'.length) + url.search, {
    method: request.method,
    body: request.method === 'GET' ? undefined : await request.text(),
  });
  return json(await r.json(), r.status, cors);
}

/* ---------- MCP-Connector ----------
 * Zustandslos, eine JSON-Antwort je Anfrage. Spricht die aktuelle Fassung 2026-07-28 (Version in
 * `_meta` jeder Anfrage) und die älteren mit initialize-Handshake, damit es egal ist, welche
 * davon Claude gerade benutzt. */
const NEU = '2026-07-28';
const ALT = ['2025-11-25', '2025-06-18', '2025-03-26'];
const META = 'io.modelcontextprotocol/';
const DIENST = { name: 'Essensplan', version: '1.0.0' };
const DATUM = { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$', description: 'Tag als JJJJ-MM-TT. Ohne Angabe: heute in Deutschland.' };
const TAGESPLAN = {
  type: 'object',
  properties: {
    datum: { type: 'string' }, wochentag: { type: 'string' },
    geladen: { type: 'boolean', description: 'false: Die Mac-App hat noch keinen Essensplan geschickt.' },
    gerichte: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' }, zeit: { type: 'string' }, name: { type: 'string' }, art: { type: 'string' },
          kcal: { type: 'number' }, protein: { type: 'number' }, gegessen: { type: 'boolean' },
          kochen: { type: 'boolean', description: 'true: Wird an diesem Tag nur gekocht, gegessen und abgehakt wird es an einem anderen.' },
          kochzeit: { type: 'string', description: 'Uhrzeit, ab der gekocht wird, wenn das vor dem Essen liegt.' },
          fuer: { type: 'string', description: 'Für welche Mahlzeiten der Topf reicht.' },
          zutaten: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, menge: { type: 'string', description: 'die eigene Portion' }, topf: { type: 'string', description: 'der ganze Topf' } } } },
          schritte: { type: 'array', items: { type: 'string' } },
        },
        required: ['id', 'name', 'gegessen'],
      },
    },
  },
  required: ['datum', 'wochentag', 'geladen', 'gerichte'],
};
const WERKZEUGE = [
  {
    name: 'essen_heute', title: 'Essensplan eines Tages',
    description: 'Liest die Gerichte eines Tages mit Uhrzeit, Kochbeginn, Zutaten für die Portion und den ganzen Topf, Kochschritten und ob sie schon gegessen sind.',
    inputSchema: { type: 'object', properties: { datum: DATUM }, additionalProperties: false },
    outputSchema: TAGESPLAN,
    annotations: { title: 'Essensplan eines Tages', readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'gericht_abhaken', title: 'Gericht abhaken',
    description: 'Markiert ein Gericht als gegessen oder nimmt den Haken zurück. Gegessene Zutaten landen auf der Einkaufsliste der Mac-App. Einträge mit kochen: true lassen sich nicht abhaken. Antwortet mit dem ganzen Tag.',
    inputSchema: {
      type: 'object',
      properties: { datum: DATUM, mahlzeit: { type: 'string', description: 'id des Gerichts aus essen_heute' }, gegessen: { type: 'boolean' } },
      required: ['mahlzeit', 'gegessen'], additionalProperties: false,
    },
    outputSchema: TAGESPLAN,
    annotations: { title: 'Gericht abhaken', readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
];

/* Vergleich über Hashes: Weder Länge noch Inhalt des Schlüssels lassen sich an der Antwortzeit ablesen. */
async function gleich(a, b) {
  const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

async function werkzeug(env, name, arg) {
  const lager = speicher(env);
  const holen = async (pfad, opts) => { const r = await lager.fetch('https://do' + pfad, opts); return { ok: r.ok, d: await r.json() }; };
  const datum = arg.datum === undefined || arg.datum === null ? berlinDatum(Date.now()) : arg.datum;
  if (!istDatum(datum)) return { fehler: 'datum: JJJJ-MM-TT erwartet' };
  const tag = await holen('/tag?datum=' + datum);
  if (name === 'essen_heute') return tag.d;
  if (typeof arg.gegessen !== 'boolean') return { fehler: 'gegessen: true oder false erwartet' };
  if (!tag.d.geladen) return { fehler: 'Es ist noch kein Essensplan da. Die Mac-App schickt ihn, sobald sie läuft.' };
  const gericht = tag.d.gerichte.find(g => g.id === arg.mahlzeit);
  if (!gericht) return { fehler: 'Dieses Gericht steht am ' + tag.d.wochentag + ' nicht im Plan.' };
  if (gericht.kochen) return { fehler: gericht.name + ' wird am ' + tag.d.wochentag + ' nur gekocht. Abgehakt wird es an dem Tag, an dem du es isst.' };
  const r = await holen('/haken', { method: 'POST', body: JSON.stringify({ haken: [{ datum, mahlzeit: arg.mahlzeit, gegessen: arg.gegessen, ts: Date.now() }] }) });
  if (!r.ok) return { fehler: r.d.message };
  return (await holen('/tag?datum=' + datum)).d;
}

export async function mcp(request, env) {
  if (!env.MCP_KEY || !env.TRAINER) return json({ message: 'Connector ist nicht eingerichtet' }, 503);
  /* Schutz gegen DNS-Rebinding, vom Protokoll verlangt. Claude ruft vom Server aus auf, ohne Origin. */
  const origin = request.headers.get('Origin');
  if (origin && !['https://claude.ai', 'https://claude.com'].includes(origin)) return json({ message: 'Herkunft nicht erlaubt' }, 403);
  const m = /^Bearer (.+)$/i.exec(request.headers.get('Authorization') || '');
  if (!m || !await gleich(m[1].trim(), env.MCP_KEY)) return json({ message: 'Schlüssel fehlt oder ist falsch' }, 401, { 'WWW-Authenticate': 'Bearer' });
  if (request.method !== 'POST') return json({ message: 'Nur POST' }, 405, { Allow: 'POST' });

  let a;
  try { a = JSON.parse(await request.text()); } catch (e) { return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Kein gültiges JSON' } }, 400); }
  const fehler = (code, message, status, data) => json({ jsonrpc: '2.0', id: a && a.id !== undefined ? a.id : null, error: Object.assign({ code, message }, data ? { data } : {}) }, status || 200);
  if (!a || typeof a !== 'object' || Array.isArray(a) || a.jsonrpc !== '2.0' || typeof a.method !== 'string') return fehler(-32600, 'Eine einzelne JSON-RPC-Anfrage wird erwartet', 400);
  if (a.id === undefined) return new Response(null, { status: 202 });   // Mitteilung, braucht keine Antwort

  const p = a.params && typeof a.params === 'object' ? a.params : {}, meta = p._meta || {};
  const version = meta[META + 'protocolVersion'], kopf = request.headers.get('MCP-Protocol-Version');
  const modern = version !== undefined || kopf === NEU;
  if (modern) {
    if (version !== kopf) return fehler(-32020, 'MCP-Protocol-Version im Kopf und in _meta stimmen nicht überein', 400);
    if (version !== NEU) return fehler(-32022, 'Unsupported protocol version', 400, { supported: [NEU].concat(ALT), requested: version });
    if (request.headers.get('Mcp-Method') !== a.method) return fehler(-32020, 'Mcp-Method passt nicht zur Anfrage', 400);
    if (a.method === 'tools/call' && request.headers.get('Mcp-Name') !== p.name) return fehler(-32020, 'Mcp-Name passt nicht zur Anfrage', 400);
  } else if (a.method !== 'initialize' && kopf && !ALT.includes(kopf)) {
    return fehler(-32022, 'Unsupported protocol version', 400, { supported: [NEU].concat(ALT), requested: kopf });
  }
  const ergebnis = (r, merkbar) => json({
    jsonrpc: '2.0', id: a.id,
    result: modern ? Object.assign({ resultType: 'complete' }, r, merkbar ? { ttlMs: 3600000, cacheScope: 'private' } : {}, { _meta: { [META + 'serverInfo']: DIENST } }) : r,
  });

  if (modern && a.method === 'server/discover') return ergebnis({ supportedVersions: [NEU].concat(ALT), capabilities: { tools: {} } }, true);
  if (!modern && a.method === 'initialize') {
    return ergebnis({ protocolVersion: ALT.includes(p.protocolVersion) ? p.protocolVersion : ALT[0], capabilities: { tools: {} }, serverInfo: DIENST });
  }
  if (!modern && a.method === 'ping') return ergebnis({});
  if (a.method === 'tools/list') return ergebnis({ tools: WERKZEUGE }, true);
  if (a.method === 'tools/call') {
    if (!WERKZEUGE.some(w => w.name === p.name)) return fehler(-32602, 'Unbekanntes Werkzeug');
    const d = await werkzeug(env, p.name, p.arguments && typeof p.arguments === 'object' ? p.arguments : {});
    if (d.fehler) return ergebnis({ content: [{ type: 'text', text: d.fehler }], isError: true });
    return ergebnis({ content: [{ type: 'text', text: JSON.stringify(d) }], structuredContent: d });
  }
  return fehler(-32601, 'Unbekannte Methode', modern ? 404 : 200);
}
