/* ===== Kraftlog — Übungs-Icons =====
 * Kleine, schematische Kachel je Übung: Hintergrundfarbe = Muskelgruppe,
 * Piktogramm = Equipment. Rein per SVG (offline, keine externen Bilder).
 * window.KraftlogIcons.thumb(ex, big) → HTML-String einer Kachel.
 * window.KraftlogIcons.sym(name) → Bediensymbol (ab v48): eine Handschrift für die
 * ganze App statt Schriftzeichen wie ‹ › ⋯ ✓, die je Gerät anders aussehen.
 */
window.KraftlogIcons = (function () {
  'use strict';

  /* Muskelgruppen-Farben (in Hell & Dunkel gut sichtbar) */
  const MG_COLOR = {
    'Brust': '#ff5a5f',
    'Rücken': '#3a86ff',
    'Schultern': '#ff9f0a',
    'Bizeps': '#a06bff',
    'Trizeps': '#12b5b0',
    'Beine': '#34c759',
    'Gesäß': '#ff5fa2',
    'Bauch/Core': '#d4a017',
    'Waden': '#b5773a',
    'Unterarme': '#6366f1'
  };

  /* Equipment-Piktogramme (24×24, Kontur in currentColor) */
  const EQ_ICON = {
    'Langhantel':
      '<line x1="2" y1="12" x2="22" y2="12"/><line x1="5" y1="7" x2="5" y2="17"/>' +
      '<line x1="7.5" y1="9" x2="7.5" y2="15"/><line x1="19" y1="7" x2="19" y2="17"/>' +
      '<line x1="16.5" y1="9" x2="16.5" y2="15"/>',
    'SZ-Stange':
      '<path d="M2 12h4.5l2-3 2 6 2-6 2 3H21"/><line x1="4" y1="8.5" x2="4" y2="15.5"/>' +
      '<line x1="20" y1="8.5" x2="20" y2="15.5"/>',
    'Kurzhantel':
      '<rect x="3.5" y="7" width="4" height="10" rx="1.5"/><rect x="16.5" y="7" width="4" height="10" rx="1.5"/>' +
      '<line x1="7.5" y1="12" x2="16.5" y2="12"/>',
    'Maschine':
      '<rect x="7" y="5.5" width="10" height="14" rx="1.5"/><line x1="7" y1="9.5" x2="17" y2="9.5"/>' +
      '<line x1="7" y1="12.5" x2="17" y2="12.5"/><line x1="7" y1="15.5" x2="17" y2="15.5"/>',
    'Kabelzug':
      '<circle cx="12" cy="5.5" r="2.4"/><path d="M12 7.9V14"/>' +
      '<path d="M9.5 14h5v2.2a2.5 2.5 0 0 1-5 0z"/>',
    'Körpergewicht':
      '<circle cx="12" cy="5" r="2.3"/><path d="M12 7.3v7.2"/>' +
      '<path d="M12 9.5l-4-1.8M12 9.5l4-1.8"/><path d="M12 14.5l-3 5M12 14.5l3 5"/>',
    'Multipresse':
      '<line x1="6" y1="3" x2="6" y2="21"/><line x1="18" y1="3" x2="18" y2="21"/>' +
      '<line x1="7.5" y1="12" x2="16.5" y2="12"/><line x1="9.5" y1="9" x2="9.5" y2="15"/>' +
      '<line x1="14.5" y1="9" x2="14.5" y2="15"/>'
  };

  function softBg(hex) {
    const n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',0.16)';
  }

  function thumb(ex, big) {
    const color = MG_COLOR[ex && ex.mg] || '#8e8e93';
    const inner = EQ_ICON[ex && ex.eq] || EQ_ICON['Kurzhantel'];
    return '<span class="ex-thumb' + (big ? ' ex-thumb-lg' : '') + '" style="background:' + softBg(color) + ';color:' + color + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true">' + inner + '</svg></span>';
  }

  /* Bediensymbole: 24×24, Kontur in currentColor, runde Enden. `f` = gefüllt. */
  const SYM = {
    zurueck: '<path d="M14.5 5l-7 7 7 7"/>',
    weiter: '<path d="M9.5 5.5l6.5 6.5-6.5 6.5"/>',
    hoch: '<path d="M5.5 15l6.5-6.5L18.5 15"/>',
    runter: '<path d="M5.5 9l6.5 6.5L18.5 9"/>',
    mehr: '<g fill="currentColor" stroke="none"><circle cx="5.5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18.5" cy="12" r="1.8"/></g>',
    haken: '<path d="M5 12.8l4.6 4.6L19 7"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13"/>',
    minus: '<path d="M6 12h12"/>',
    zu: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    start: '<path d="M8.6 6.1c0-.9 1-1.5 1.8-1l8.7 5.9c.7.5.7 1.5 0 2l-8.7 5.9c-.8.5-1.8-.1-1.8-1z" fill="currentColor" stroke="none"/>',
    tausch: '<path d="M4.5 8.5h13M14.5 5l3.5 3.5L14.5 12M19.5 15.5h-13M9.5 12L6 15.5 9.5 19"/>',
    stift: '<path d="M4.8 19.2l.9-4L15.9 5a2 2 0 0 1 2.9 0l.2.2a2 2 0 0 1 0 2.9L8.8 18.3z"/><path d="M14 7l3 3"/>',
    notiz: '<rect x="5" y="4" width="14" height="16" rx="3"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
    waerme: '<path d="M12 3.5c.6 3.3 5.3 5.2 5.3 10a5.3 5.3 0 0 1-10.6 0c0-2 .9-3.3 2-4.3.3 1.3 1 2 1.7 2.2C9.9 8.3 10.5 5.5 12 3.5z"/>',
    pause: '<circle cx="12" cy="13.5" r="7"/><path d="M12 9.8v3.7l2.4 1.5M9.7 3h4.6"/>',
    ordnen: '<path d="M8 5v14M8 5L5 8M8 5l3 3M16 19V5M16 19l-3-3M16 19l3-3"/>',
    loeschen: '<path d="M5 7h14M9.5 7V5.3c0-.7.6-1.3 1.3-1.3h2.4c.7 0 1.3.6 1.3 1.3V7M7 7l.8 11.2c.1 1 .9 1.8 1.9 1.8h4.6c1 0 1.8-.8 1.9-1.8L17 7M10.3 11v5M13.7 11v5"/>',
    kopie: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.8"/><path d="M15.5 8.5V7.3a2.8 2.8 0 0 0-2.8-2.8H7.3a2.8 2.8 0 0 0-2.8 2.8v5.4a2.8 2.8 0 0 0 2.8 2.8h1.2"/>',
    teilen: '<path d="M12 14.5V4M8.3 7.5L12 3.8l3.7 3.7"/><path d="M8 11H7a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2h-1"/>',
    holen: '<path d="M12 4v10.5M8.3 11l3.7 3.7 3.7-3.7"/><path d="M5 16v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"/>',
    kalender: '<rect x="4.5" y="5.5" width="15" height="14" rx="3"/><path d="M4.5 10h15M8.5 3.5v3.5M15.5 3.5v3.5"/>',
    laufen: '<circle cx="14.7" cy="4.8" r="1.7"/><path d="M7 10.2l3.3-2.7 3.4 1.3-2.7 4.7 3 2.5-.8 4.5M13.7 8.8l1.8 2.7 3 .5M10.3 14.5l-1.6 2.7-3.7.6"/>',
    hantel: '<path d="M7 7.5v9M17 7.5v9M7 12h10M3.5 9.8v4.4M20.5 9.8v4.4"/>',
    info: '<circle cx="12" cy="12" r="8.3"/><path d="M12 11v5"/><circle cx="12" cy="8.1" r=".6" fill="currentColor"/>',
    glocke: '<path d="M6.5 16.5c1-1.2 1.3-2.5 1.3-5a4.2 4.2 0 0 1 8.4 0c0 2.5.3 3.8 1.3 5z"/><path d="M10.2 19.3a2 2 0 0 0 3.6 0"/>',
    anzeige: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/>',
    sichern: '<path d="M12 3.8l7 2.6v5c0 4.3-2.9 7.4-7 8.8-4.1-1.4-7-4.5-7-8.8v-5z"/><path d="M9 12l2.2 2.2L15.2 10"/>',
    wolke: '<path d="M7.5 18.5a3.8 3.8 0 0 1-.4-7.6 5 5 0 0 1 9.6-.9 4.3 4.3 0 0 1-.4 8.5z"/>',
    reha: '<path d="M12 19.5s-7-4-7-9.2A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.3c0 5.2-7 9.2-7 9.2z"/>',
    coach: '<path d="M12 4l1.7 4.8L18.5 10.5l-4.8 1.7L12 17l-1.7-4.8L5.5 10.5l4.8-1.7z"/><path d="M18.5 15.5v4M16.5 17.5h4"/>',
    uhr: '<circle cx="12" cy="12" r="8.3"/><path d="M12 7.5V12l3 2"/>',
    neu: '<path d="M19 12a7 7 0 1 1-2.2-5.1M19 4.5v3.7h-3.7"/>',
    liste: '<path d="M9 7h10M9 12h10M9 17h10"/><g fill="currentColor" stroke="none"><circle cx="5.3" cy="7" r="1.2"/><circle cx="5.3" cy="12" r="1.2"/><circle cx="5.3" cy="17" r="1.2"/></g>',
    warnung: '<path d="M12 4.5l8 14.5H4z"/><path d="M12 10.5v3.7"/><circle cx="12" cy="16.5" r=".5" fill="currentColor"/>'
  };
  function sym(name, cls) {
    return '<svg class="sym' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (SYM[name] || '') + '</svg>';
  }

  return { thumb, sym, MG_COLOR };
})();
