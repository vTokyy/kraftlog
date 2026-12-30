# Kraftlog — Aufbau und Architektur

Stand: Dezember 2026 (App-Version v47; die Abschnitte tragen jeweils „ab vNN"). Kraftlog ist ein Krafttraining- und Lauf-Tracker mit
Fokus auf progressivem Overload: Gewicht, Wiederholungen, Sätze, echte Satzpausen, RPE,
PRs, evidenzbasierte Steigerungsvorschläge, Wochenplan mit Volumen-Analyse, Strong-Import,
Strava-Anbindung und Push-Weckruf am Pausenende. Sprache der Oberfläche: Deutsch.

---

## 1. Designprinzipien

- **Komplett eigenständig, ohne Claude/Server-Abhängigkeit.** Die App ist reines
  Vanilla-HTML/CSS/JavaScript ohne Framework, ohne Build-Tooling im eigentlichen Sinn,
  ohne externe Bibliotheken, ohne Datenbank-Server. Alles läuft im Browser.
- **Offline-first.** Ein Service Worker cacht die komplette App beim ersten Besuch;
  danach funktioniert sie ohne Internet. Daten liegen ausschließlich lokal (localStorage).
- **Keine Emojis in der UI** — alle Icons sind Inline-SVG.
- **Nur Hochformat** (Manifest `orientation: portrait` + CSS-Sperre im Querformat).
- **Apple-Look:** Systemschrift (-apple-system/SF Pro), CSS-Design-Tokens, Dark/Light
  automatisch nach Systemeinstellung mit manuellem Override, Safe-Area-Unterstützung
  für Dynamic Island/Notch (`viewport-fit=cover` + `env(safe-area-inset-*)`).
- **Serverseitiges nur wo unvermeidbar:** Ein einziger selbst gehosteter Cloudflare
  Worker übernimmt die zwei Dinge, die der Browser nicht kann (Strava-OAuth ohne
  Client-Secret im Browser; Push-Weckrufe bei gesperrtem Gerät). Beides ist optional —
  die App funktioniert vollständig ohne.

## 2. Verteilung / Plattformen

| Kanal | Was | Details |
|---|---|---|
| **iPhone (primär)** | PWA auf GitHub Pages | https://vtokyy.github.io/kraftlog/ (Repo github.com/vTokyy/kraftlog). Installation über Safari → „Zum Home-Bildschirm". `display: standalone`, eigene Icons. |
| **Mac** | `~/Desktop/Kraftlog.app` | AppleScript-Bundle (per `osacompile` erzeugt): der 6-Zeilen-Launcher `main.applescript` öffnet `Contents/Resources/app/index.html` im Standardbrowser (file://-Kontext). Daten hängen am Bundle-Pfad — App nicht verschieben. |
| **Single-File** | `dist/kraftlog-artifact.html` | Vom Build-Skript erzeugte Ein-Datei-Variante (CSS + alle 6 Skripte inline), lauffähig per file:// ohne jegliche Netzwerkzugriffe. |

Mac und iPhone synchronisieren **nicht** automatisch; Brücke ist der JSON-Export/-Import.
Update-Workflow: im Quellcode-Ordner editieren → `python3 build.py all --bump` → `git push`
(GitHub Pages deployt automatisch; der Versions-Bump invalidiert den Service-Worker-Cache).

## 3. Dateien und Module

Quellcode: `~/Documents/00_Desktop/Kraftlog-Quellcode/` (eigenes Git-Repo).

| Datei | Zeilen | Rolle |
|---|---|---|
| `index.html` | 88 | Gerüst: einziger Render-Container `<main id="view">`, feste Timer-Bar, Tab-Bar (5 Tabs), Bottom-Sheet, Toast/Konfetti, Rücksprung-Button, Querformat-Sperre. Lädt die Skripte mit Cache-Buster `?v=N` in fester Reihenfolge. |
| `style.css` | 2173 | Design-Tokens als CSS-Variablen, dreifache Dark/Light-Mechanik, Safe-Area, Blur-Tab-Bar, max-width 560 px. |
| `exercises.js` | 128 | Statische Übungsdatenbank: **89 Übungen**, 10 Muskelgruppen, 7 Equipment-Typen. Ab v47 mit Athletik-Übungen (Sprünge, Schlitten, Halte- und Stufen-Übungen), siehe Abschnitt 9d. |
| `icons.js` | 106 | SVG-Übungskacheln: Hintergrundfarbe = Muskelgruppe (10 Farben), Piktogramm = Equipment. Ab v48 dazu `sym(name)`: alle Bediensymbole aus einem Satz, eine Strichstärke. |
| `coach.js` | 1822 | Evidenzbasiertes Offline-Regelwerk: Pausen, Rep-Bereiche, Laststeigerung, **Satzzahl**, Deload, Wochenvolumen-Ziele, Reha-Modus, **4-Wochen-Periodisierung**. Jede Empfehlung trägt einen vollständigen Satzplan (kg und Wdh. je Arbeitssatz) plus Umsetzungsschritte. |
| `charts.js` | 257 | Handgerollte SVG-Charts (`lineChart`, `barChart`), Farben nur über CSS-Variablen → Dark Mode automatisch. |
| `timer.js` | 210 | Signal-Primitiven: Gong als Pausenende-Signal (Undertaker-Bell, MP3-Data-URI), WebAudio-Glocke als Rückfall, eingebettete WAV-Töne, Audio Session API, Vibration, ab v48 die Tick-Flächen für Haptik auf dem iPhone. |
| `app.js` | 7014 | Die gesamte App-Engine (State, Rendering, Workout-Maschine, Import/Export, Strava, Push). |
| `sw.js` | 95 | Service Worker: Precache (13 Dateien), cache-first, Push-Handler. |
| `manifest.webmanifest` | 17 | PWA-Manifest (standalone, portrait, Icons inkl. maskable). |
| `build.py` | 129 | Build: `.app` befüllen, Single-File-Artifact bauen, `--bump` synchronisiert `?v=N` und SW-Version, CSP-Sanity-Checks. |
| `main.applescript` | 6 | Mac-Launcher. |
| `worker/` | ~650 | Cloudflare Worker `kraftlog-proxy` (Strava, Push und Trainer-Ablage, via wrangler deploybar). |
| `strava-proxy.js` | 77 | Ältere reine Strava-Variante des Workers (Copy-Paste ins Cloudflare-Dashboard). |

Ladereihenfolge (app.js zuletzt, konsumiert die Globals der anderen):
`exercises.js → icons.js → coach.js → charts.js → timer.js → app.js`.
Modul-Muster: `icons.js`, `coach.js`, `charts.js` und `timer.js` sind IIFEs, die je genau
ein `window.*`-Objekt exportieren (`KraftlogIcons`, `KraftlogCoach`, `KraftlogCharts`,
`KraftlogTimer`); `exercises.js` ist eine reine Datendatei mit drei Globals
(`KRAFTLOG_EXERCISES`, `KRAFTLOG_MUSKELGRUPPEN`, `KRAFTLOG_EQUIPMENT`).

## 4. Frontend-Architektur (app.js)

**Kein Framework, kein Router, keine Komponenten.** Eine IIFE mit `'use strict'`:

- **Rendering:** Views sind Funktionen, die HTML-Strings bauen (mit `esc()` als
  XSS-Escaper) und in `#view` injizieren. Navigationszustand lebt in Modul-Variablen
  (`tab`, `trainSub`, `uebSub`, `verlaufSub`, Draft-Objekte der Editoren …).
- **Event-Delegation:** Vier delegierte UI-Listener auf `document` (click, input,
  change, focusin; dazu kommen `visibilitychange` für Save-Flush/Wake-Lock und
  `beforeunload` am window).
  Klicks laufen über `e.target.closest('[data-action]')` in eine zentrale `ACTIONS`-Map
  mit ~120 benannten Aktionen — Buttons deklarieren ihr Verhalten rein über
  `data-action`-Attribute. `focusin` markiert bei Zahlenfeldern den gesamten Wert
  (Übertippen statt Anhängen, iOS-Workaround).
- **Persistenz:** Globaler State `S` als JSON unter `localStorage['kraftlog-state-v1']`.
  `save()` direkt, `saveSoon()` mit 250-ms-Debounce für Eingaben; Flush bei
  `visibilitychange` und `beforeunload`. Ein Ticker (`setInterval`, 500 ms) aktualisiert
  Timer-Bar und Laufzeit-Anzeigen — der Timer selbst ist rein timestampbasiert
  (übersteht Reload, Sperren, App-Wechsel).
- **Selbstheilung:** `sanitizeState()` erzwingt nach jedem Laden/Import Typen und filtert
  kaputte Datensätze; `migrate()` ist als Fall-through-Switch für künftige
  Schemaversionen vorbereitet (aktuell `schemaVersion: 1`). Stammt der gespeicherte
  State aus einer **neueren** App-Version, geht die App in einen readOnly-Modus
  (Warnbanner, speichert nichts — Schutz vor Datenverlust durch Downgrade).
- **PRs werden nie gespeichert**, sondern immer aus der Historie berechnet
  (selbstheilend bei Edits/Löschungen). e1RM nach **Epley**: `kg · (1 + reps/30)`
  (bei 1 Wiederholung direkt `kg`), nur für 1–15 Wiederholungen gewertet.
  PR-Priorität: Gewicht > e1RM > Wiederholungen.

### Vorgabewerte beim Trainingsstart (`satzVorgabe`)

`buildWoExercise()` füllt jeden Arbeitssatz aus zwei Quellen: dem Plan-Ziel und dem
entsprechenden Satz der **letzten** Einheit. Bis v35 gewann dabei immer der Plan
(`z.reps != null ? z.reps : ref.reps`) — mit einer stillen Falle: Plan 8/8/5, letzte
Einheit tatsächlich 8/8/6, im Feld stand wieder **5**. Wer dann 6 schafft, hält das
für Fortschritt, obwohl es exakt der Vorwoche entspricht.

Seit v36 gilt: **das Plan-Ziel ist eine Untergrenze, kein Deckel.** Die Vorgabe liegt
nie unter dem, was zuletzt schon stand. Wiederholungen werden dabei nur übernommen,
wenn sie bei **mindestens demselben Gewicht** zustande kamen — mehr Wdh. bei weniger
Last sind kein Fortschritt und als Vorgabe für ein schwereres Gewicht falsch.

Die Regel ist als reine Funktion `satzVorgabe(z, ref)` herausgezogen und mit
`test-vorgabe.js` abgedeckt (12 Fälle inkl. Körpergewicht und leerer Historie).

Unberührt bleibt `repMin`/`repMax` für den Coach: die kommen weiter aus dem **Plan**,
nicht aus der Vorbelegung. Sonst würde eine einzelne gute Einheit den Boden dauerhaft
anheben und eine spätere Normalleistung als „verfehlt" gelten.

### Aufwärmsätze: 2, 3 oder 4 (ab v42)

`WARMUP_RAMPEN` kennt drei Längen; `warmupSatzzahl(ex, targetKg)` **empfiehlt** eine,
erzwingt sie aber nicht — die Auswahl steht als Segmented Control im Aufwärm-Sheet
(Vorlagen-Editor wie Training), die Empfehlung ist dort markiert und begründet.

| Rampe | Stufen | Empfohlen bei |
|---|---|---|
| 4 | 40 % ×10 · 60 % ×5 · 75 % ×3 · 88 % ×2 | große Muskelgruppe **und** ≥ 100 kg |
| 3 | 50 % ×8 · 70 % ×4 · 85 % ×2 | große Muskelgruppe (Beine, Gesäß, Brust, Rücken) |
| 2 | 50 % ×8 · 75 % ×4 | alles andere |

Die Wiederholungen sinken, je näher es ans Arbeitsgewicht geht: Aufwärmen soll das
Muster einschleifen und das Gewebe hochfahren, nicht Kraft kosten. Die 4er-Rampe hat
deshalb eine zusätzliche Stufe **unten**, nicht vier lange Sätze. Die übrigen Regeln
bleiben: nie unter der leeren Stange, nie auf oder über dem Arbeitsgewicht, streng
aufsteigend, 2,5-kg-Raster. Abgedeckt durch `test-warmup.js`.

### Pausenziel mitten im Training (ab v42)

Vorher ließ sich eine laufende Pause nur **verlängern** (+30 s); ein eigener Wert je
Übung war nur über den Umweg Übungen-Tab erreichbar. Jetzt zwei Wege:

- **Übungsmenü im Training** → „Pausenziel: 3:30 min…" → Rad, dann *Immer für diese
  Übung* (`S.exerciseSettings[exId].restSec`), *Nur dieses Training* (`wex.restSec`)
  oder *auf automatisch zurücksetzen*.
- **Tippen auf den laufenden Countdown** (`#timer-text` ist jetzt die Schaltfläche) →
  Ziel der laufenden Pause ändern, optional gleich für die Übung merken. Ein noch
  nicht erreichtes neues Ziel setzt `signaled` zurück, der Gong kommt also noch.

Rangfolge in `restTarget()`: Satz-`restZiel` → Plan-/Tagesvorgabe (`wex.restSec`) →
Übungs-Einstellung → **Periodisierungswoche** → Coach-/Pauschalwert.

### Coach-Vorschlag übernehmen (`vorschlagAufSaetze`)

Der Chip `prog-apply` schrieb das Wiederholungsziel bis v36 in **alle** offenen
Arbeitssätze. Seit dem Coach-Umbau ist das falsch: „62,5 kg × 6 Wdh." meint den
**Top-Satz**, nicht jeden Satz — der Abfall über die Sätze ist eine eigene Achse.
Aus einer Vorbelegung 8/8/6 konnte so bei einem Halte-Vorschlag ein 5/5/5 werden,
also genau der Rückschritt, den `satzVorgabe()` gerade verhindert.

Seit v37: **Gewicht** auf alle offenen Arbeitssätze, **Wiederholungsziel** nur auf den
ersten. Die hinteren behalten ihre Vorbelegung, **gedeckelt** auf das Ziel — kein
späterer Satz darf über dem ersten stehen (bei gleicher Last unplausibel), niedriger
darf er sein. Leere Felder bekommen das Ziel als Startwert.

| Vorbelegung | Vorschlag | Ergebnis |
|---|---|---|
| 8/8/6 @ 60 | 62,5 kg × 6 | 6/6/6 @ 62,5 |
| 8/8/6 @ 60 | 60 kg × 8 | 8/8/**6** @ 60 |
| 8/8/6 @ 60 | 60 kg × 10 | 10/8/6 @ 60 |

**Ab v42 ist das der Rückfallweg.** Der Regelfall ist der vierte Parameter `plan`:
Der Coach liefert für **jeden** Arbeitssatz ein eigenes `{ kg, reps }`, und die
Zuordnung läuft positionsgenau über alle Arbeitssätze — abgehakte zählen mit, werden
aber nie überschrieben. Hat der Plan mehr Sätze als die Übung (weil `satzZahl()` einen
dazugelegt hat), werden sie **ergänzt**; überzählige bleiben stehen: Sätze wegzunehmen
ist keine Entscheidung, die ein Tipp auf einen Vorschlag treffen sollte.

Abgedeckt durch `test-apply.js` (13 Fälle inkl. Aufwärm- und erledigter Sätze,
Satzplan kürzer/länger als die Übung).

### Abgehakte Sätze bleiben bearbeitbar (ab v38)

Bis v37 setzte das Rendering `disabled` auf die gesamte Zeile, sobald ein Satz
abgehakt war (`const dis = (done || auswahl) ? ' disabled' : ''`) — inklusive des
Hakens selbst. Ein Vertipper war damit nur durch Löschen und Neuanlegen des Satzes
zu korrigieren. `checkSet()` konnte Sätze die ganze Zeit wieder aufmachen
(`if (s.done === true) { s.done = false; … }`), der Pfad war über die UI nur
unerreichbar.

Jetzt sperrt `dis` nur noch im **Auswahl-Modus**, wo die Zeile als Checkbox dient.

**Folge davon — PR-Neuberechnung.** Wer 100 × 8 abhakt (PR!) und den Vertipper auf
100 × 5 korrigiert, hätte sonst ein falsches PR-Abzeichen am Satz und beim Speichern
eine Historie, die einen Rekord behauptet, den es nie gab. `prNeuBerechnen(xi)`
bewertet deshalb **alle** abgehakten Sätze der Übung in Abhak-Reihenfolge neu — es
reicht nicht, nur den geänderten Satz zu prüfen, weil PRs aufeinander aufbauen:
korrigiert man den ersten Satz nach unten, kann der dritte nachträglich zum PR werden.

Aufgerufen an drei Stellen:

| Auslöser | Warum |
|---|---|
| `input` auf kg/Wdh. eines abgehakten Satzes | Wert geändert. **Ohne `render()`** — das würde beim Tippen den Fokus aus dem Feld reißen |
| `change` (Feld verlassen) und ± | ruft `satzNachziehen()` (ab v48): Das Abzeichen zieht nach 700 ms nach, frühestens wenn kein Finger liegt und kein Feld der Satzzeile offen ist |
| `set-warmup` auf einem abgehakten Satz | Aufwärmsätze zählen nicht für PRs |

Der `change`-Zweig steht **vor** dem Einstellungs-Zweig: Workout-Felder tragen
ebenfalls ein `data-set` (den Satz-Index), das dort sonst als Einstellungs-Schlüssel
gelesen würde.

CSS: `.set-row.done .step-btn` lief auf `opacity: 0.3`, weil die Buttons tatsächlich
deaktiviert waren — jetzt `0.6`, sonst sehen bedienbare Buttons tot aus. Dass die
Zeile erledigt ist, trägt der grüne Hintergrund.

Abgedeckt durch `test-pr-edit.js` (10 Fälle inkl. PR-Ketten und Aufwärmsätzen).

### Übung im Training umbenennen (ab v45)

Im Übungsmenü des laufenden Trainings (`wo-ex-menu`) gibt es „Umbenennen…"
(`wo-ex-umbenennen` → `wo-ex-umbenennen-save`). Umbenennen heißt hier: **ab jetzt als
eigene Übung weiterführen**. Es entsteht ein Eintrag in `S.customExercises`
(`eq`, `compound`, `bw`, `hint`, `ohneVolumen`, `iso` von der alten Übung geerbt, Muskelgruppe im Dialog
wählbar, `mgOk: true`), und die Karte wechselt ihre `exId`. Sätze, Gewichte und Haken
der Karte bleiben, die alte Übung behält ihren Verlauf unverändert.

- Gibt es schon eine Übung mit diesem Namen (eingebaut oder eigen), wird **sie**
  verwendet statt einer Dublette; steht sie bereits im selben Training, bricht die
  Aktion mit einem Toast ab.
- `restSec` und `notiz` aus `exerciseSettings` wandern mit, ein Periodisierungsblock
  **nicht** (der hängt an der Historie der alten Übung).
- `wex.ersetztFuer` merkt sich die Plan-Übung. Damit greift am Trainingsende die
  vorhandene Rückfrage „Plan aktualisieren?" — der Plan selbst wird nie still geändert.
- Unterschied zu „Übung ersetzen": Dort wechselt die Bewegung, abgehakte Sätze
  bleiben bei der alten Übung. Beim Umbenennen ist es dieselbe Bewegung, also wandert
  die ganze Karte.

### Zuordnung der eigenen Übungen prüfen (ab v45)

`zuordnungPruefen()` hält jede eigene Übung gegen `strongGuessMgEq(name)`. Der Rater
liefert seit v45 zusätzlich `sicher` (eine Regel hat gegriffen; ohne Treffer bleibt
der Import-Fallback „Rücken"). Daraus drei Töpfe im Sheet `zu-pruefen` (Einstieg im
Wochenplan): **auffällig** (Name legt eine andere Muskelgruppe nahe → „Auf X ändern"
oder „Passt so"), **unklar** (Name sagt nichts → „X stimmt") und unauffällig.
„Passt so" setzt `mgOk: true` an der Übung, damit sie nicht wieder gemeldet wird.
Geändert wird nur auf Knopfdruck. Die Regeln in `REGELN` stehen in Vorrang-Reihenfolge
(das Spezifische vor dem Allgemeinen), sonst landet „Calf Press (Leg Press)" über
`press` bei den Schultern.

### Training-Ansicht nach App-Wechsel (ab v44)

- **Kein „Training fortsetzen?" mehr.** iOS wirft die PWA beim App-Wechsel gern aus
  dem Speicher; beim Neustart läuft ein offenes Training jetzt einfach weiter.
  Nur ein offensichtlich vergessenes Training (Start > 12 h her,
  `RESUME_FRAGEN_AB_MS`) fragt noch nach.
- **Scrollposition** im Training wird beim Verlassen (`visibilitychange` hidden,
  `beforeunload`) unter `localStorage['kraftlog-wo-scroll']` gemerkt und nach einem
  Kaltstart wiederhergestellt (nur wenn es dasselbe Training ist).
- **Pausen-Leiste bleibt stehen (v44, ersetzt in v46).** v44 hat `#timer-bar` zum
  reinen Anker ohne transform/Blur/Transition gemacht (Optik trägt `.timer-panel`)
  und die fixen Leisten per `leistenVerankern()` neu verankert. Das hat auf dem
  iPhone nicht gereicht — siehe „App-Hülle" direkt darunter.
- **−10 s** neben +30 s/Skip: kürzt die laufende Pause (Ziel min. 10 s). Fällt das
  Ziel unter die gelaufene Zeit, ist die Pause vorbei — Gong beim nächsten Tick,
  geplante Push-Meldung wird storniert.

### App-Hülle: das Dokument scrollt nicht mehr (ab v46)

**Fehlerbild:** Nach dem Schließen und Wiederöffnen der installierten App blieb die
Pausen-Leiste im Training beim Scrollen im Inhalt hängen, statt unten zu stehen.
Das ist ein bekannter WebKit-Fehler: `position: fixed` löst sich in Home-Screen-Apps
nach Kaltstart, längerer Zeit im Hintergrund oder nach der Tastatur vom Viewport
(Apple-Entwicklerforum 744327 und 800125, WebKit-Bug 297779). Eine Korrektur von
Apple gibt es nicht verlässlich; die Neu-Verankerung aus v44 hat nicht geholfen.

**Lösung:** Es gibt nichts mehr, wovon sich eine Leiste lösen könnte.

- `html`, `body`, `#app` sind genau einen Bildschirm hoch (`height: 100%`,
  `overflow: hidden`). Das Dokument scrollt nie.
- **`#view` ist der einzige Scroller** (`overflow-y: auto`). Er ist fensterbreit,
  die 560-px-Spalte entsteht über den seitlichen Innenabstand.
- `#tabbar`, `#timer-bar` und `#wo-ruecksprung` sind `position: absolute` in der
  unbeweglichen Hülle, nicht mehr `fixed`.
- Der Abstand über dem Inhalt ist ein Block (`#view::before`), kein `padding-top`:
  Sonst bliebe die klebende Kopfzeile des Trainings (`.wo-header`, `sticky`) um
  diesen Abstand unter der Oberkante hängen.
- Im JS heißt „nach oben" jetzt `nachOben()` (`#view.scrollTop = 0`); die gemerkte
  Scrollposition des Trainings liest und setzt `#view.scrollTop`. **Nie wieder
  `window.scrollTo`/`window.scrollY` für Inhalt benutzen** — das Fenster steht.
- `dokumentFest()`: iOS schiebt bei offener Tastatur das ganze Dokument nach oben
  und holt es nicht immer zurück. Sobald kein Eingabefeld mehr den Fokus hat, setzt
  die Funktion das Dokument wieder auf null (nach `focusout`, Fenster-`scroll`,
  Rückkehr in den Vordergrund). `leistenVerankern()` ist entfallen.
- `#view` bekommt unten zusätzlich `--kb` (Tastaturhöhe aus `viewportSync`), damit
  sich das unterste Feld über die Tastatur schieben lässt.
- `#sheet`, `#toast`, `#chart-tip`, `#confetti`, `#quer-hinweis` bleiben `fixed`:
  Sie liegen über allem und haben kein scrollendes Dokument mehr unter sich.

**Nebenwirkung:** Der iOS-Tipp auf die Statusleiste („nach oben springen") wirkt
nur auf ein scrollendes Dokument und entfällt damit.

**Geprüft** im Browser (375×812 und 1100×760): Scrollen, klebende Kopfzeile,
Leisten, Sheets, Räder, Tabwechsel, Wiederherstellen der Position nach Neuladen.
**Nicht geprüft:** echtes iPhone (kein Simulator auf dem Mac) — der Fehler selbst
lässt sich nur dort nachstellen.

### Haptik und Gesten (ab v48)

**Haptik auf dem iPhone.** iOS-Safari kennt kein `navigator.vibrate`. Einziger Weg für eine
Web-App ist der native Schalter `<input type="checkbox" switch>`: WebKit löst beim Umlegen
einen Tick aus, aber nur bei einem echten Finger-Tipp (`CheckboxSwitch.cpp`: vertrauenswürdiger
Klick plus laufende Nutzer-Geste). Ein `label.click()` aus dem Skript bleibt stumm. Der Tick
fällt synchron in `willDispatchClick`, also **vor** unserem Klick-Handler: Baut der die Seite
neu auf, ist der Tick schon draußen.

- `Signal.haptikWeg()` entscheidet einmal beim Start: `'vibration'` (Android), `'schalter'`
  (iPhone) oder `null`.
- `Signal.tickFlaeche()` baut `label.tick` mit einem versteckten Schalter. Ein
  `MutationObserver` legt sie in jeden `button[data-action]`, dessen Aktion in
  `TICK_AKTIONEN` steht. Das muss **vor** dem Tipp passieren.
- Der Tipp kommt deshalb **zweimal** als `click` an: erst am Label, dann am Schalter. Gezählt
  wird der zweite. Bleibt er aus (`tickOffen`), löst ein `setTimeout(0)` die Aktion trotzdem
  aus. Wer an der Click-Delegation etwas ändert, prüft beide Fälle.
- Die Schalter der Einstellungen bekommen nur das Attribut `switch` und ticken von selbst.
- Unmöglich auf dem iPhone: Tick am Pausenende, beim Halten von ±, am Pausenrad.
- `test-bedienung.js` spielt beide Klick-Wege durch und prüft, dass jeder Knopf eine Aktion
  und jede tickende Aktion einen Knopf hat.

**Halten von ±** (`haltenStart`): 420 ms warten, dann beschleunigen. Der Klick beim Loslassen
zählt nicht noch einmal (`haltenGerade`). `'step'` wirkt ab v48 auch auf abgehakte Sätze; das
PR-Abzeichen zieht über `satzNachziehen()` nach, damit kein Neuaufbau das Halten unterbricht.
Übernimmt das Scrollen den Finger (`pointercancel`), setzt `satzWertSetzen()` den Wert zurück.
Das Ende wird zusätzlich am Knopf selbst belauscht, denn der kann beim Neuaufbau aus dem
Dokument fallen.

**Doppeltipp-Sperre:** `render()` (bei Ortswechsel), `openSheet()` und `closeSheet()` merken in
`bildNeu`, wann ein neues Bild kam. Ein Druck binnen 450 ms auf fast dieselbe Stelle (unter
40 px) ist ein `nachtipp`; `aktionAusloesen()` verwirft ihn in `#view` und `#sheet`. Ohne das
startete ein doppelter Tipp auf „Fertig" gleich noch die Aktion, die im neuen Bild dort lag.
Die Tab-Leiste und skriptgesteuerte Klicks (`isTrusted` falsch) sind ausgenommen.

**Knopf bleibt unter dem Daumen:** `renderAmKnopf(el, stelle)` zeichnet neu und schiebt
`#view.scrollTop` um das nach, was der Knopf gewandert wäre. Genutzt von „+ Satz" und
„− Satz" (Training, Plan, Verlauf) und den Pfeilen im Plan-Editor; dort ist `stelle` der neue
Index der Übung.

**Sheet wegziehen, Wischen vom linken Rand, Finger übers Diagramm:** drei kleine Blöcke im
selben Abschnitt. Das Rand-Wischen klickt den vorhandenen Zurück-Knopf der Ansicht, es gibt
also keinen zweiten Rückweg mit eigener Logik.
- Ein zweiter Finger bricht die Geste ab und räumt die Lage auf (`loesen()`, `randLoesen()`).
  `render()` ruft `randLoesen()` ebenfalls, sonst bliebe die Seite verschoben stehen.
- `federt` gibt `#view` nur beim Zurückfedern einen Übergang, nie beim normalen Aufbau.
- Beim Sheet beginnt die Geste nach 8 px. So bleibt ein Tipp mit abrollendem Daumen ein Tipp.
- Wegwischen, Danebentippen und Escape gehen über `sheetZu()`: Weicht ein `.input[id]` von
  seinem Ausgangswert ab, kommt einmal ein Hinweis, erst der zweite Versuch schließt.

**VoiceOver und Tastatur:** `namenSetzen()` läuft nach jedem Aufbau von `#view` und Sheet und
gibt Feldern ohne eigenen Namen den Titel ihrer Zeile als `aria-label`, dazu die passende
Beschriftung der Eingabetaste („Fertig", „Suchen"). Enter schließt in einzeiligen Feldern nur die
Tastatur, gespeichert wird immer über den Knopf. Öffnet sich ein Sheet mit neuem Thema, geht der
Fokus auf seinen Titel und beim Schließen zurück auf den Knopf, von dem er kam.

**Höhe des Sheets:** `openSheet()` misst die alte und die neue Höhe und lässt die Oberkante
dorthin gleiten (`sheetWuchs`). Das läuft nur, wenn schon ein Sheet offen war.

**Satznamen:** `satzName(wex, si)` zählt wie die Liste, also ohne Aufwärmsätze. Pausen-Push und
Satz-Optionen nehmen ihn beide, sonst steht auf dem Sperrbildschirm eine andere Nummer als in
der App.

**Suche:** `sucheTrifft(e, q)` gilt für die Übungen-Seite und den Picker. Jedes Wort muss
vorkommen, egal ob in Name, Muskelgruppe oder Gerät.

**Ansichtswechsel erkennt `render()` selbst:** `ortJetzt()` beschreibt, wo man ist (Tab, Unterseite,
Datensatz). Ändert sich der Ort, setzt `render()` Richtung (`enter-vor`/`enter-zurueck`) und
Scrollposition (`ortScroll`). Keine Aktion muss daran denken.

**Entwürfe schützen** (`entwurfSchuetzen(weiter)`): Verlässt man Plan- oder Verlaufs-Editor mit
Änderungen, fragt ein Sheet. Jeder Weg hinaus läuft da durch: Tab, Zurück, Randwischen.

### Pausenziel je Satz (ab v39)

Pausen hingen bisher an der Übung. Jetzt kann jeder Satz — auch jeder
Aufwärmsatz — eine eigene Zeit tragen; die Standardwerte bleiben unverändert und
greifen überall, wo nichts eingetragen ist.

**Zwei Felder, die man nicht verwechseln darf.** Am Trainingssatz ist `restSec`
die **gemessene** Pause (`checkSet()` schreibt die verstrichene Zeit hinein,
`setInfoLine` zeigt sie an). Die Vorgabe liegt deshalb auf einem eigenen Feld
`restZiel` — auf demselben Feld wäre die Einstellung nach dem ersten Satz vom
Messwert überschrieben. In der **Vorlage** heißt die Vorgabe `sets[].restSec`,
weil es dort keine Messung gibt.

`restZielFuerSatz(wex, si)` liefert das Ziel, oder `null` für „kein Timer":

1. `restZiel` des Satzes (aus dem Plan bzw. heute im Sheet gesetzt)
2. Arbeitssatz → `restTarget()` wie bisher (Plan-Override → Übung → Coach)
3. Aufwärmsatz → **nur der letzte eines Blocks** bekommt den Übungs-/Coach-Wert

Zu 3: Zwischen Rampensätzen pausiert man nach Gefühl, ein voller Timer würde dort
nur den Gong mehrfach pro Übung auslösen. Vor dem ersten Arbeitssatz ist die volle
Pause dagegen richtig, damit man frisch hineingeht. „Letzter des Blocks" = der
nächste Satz existiert und ist kein Aufwärmsatz; am Ende der Übung folgt nichts,
worauf man sich erholen müsste. Mehrere Blöcke je Übung werden korrekt behandelt.

| Sätze | Timer |
|---|---|
| W W W A A A | – – 180 · 180 180 180 |
| W W A W A | – 180 · 180 · 180 180 |
| W W W (ohne Arbeitssatz) | – – – |

**Bearbeitet wird an zwei Stellen:** dauerhaft im Vorlagen-Editor (Spalte „P s"
je Satzzeile, leer = `auto`), für heute im Satz-Optionen-Sheet (Tippen auf die
Satznummer). Das Sheet zeigt im Platzhalter, was „auto" konkret bedeutet.

**Zwei Stellen, die die Werte sonst verloren hätten** und deshalb mit angepasst
wurden: `tplStrukturUpdate()` (Plan-Abgleich nach dem Training — baut die
Vorlagen-Sätze aus dem Workout neu und hätte die Pausen weggeworfen; Quelle ist
`restZiel`, nicht die gemessene `restSec`) und der Übungstausch im Training
(Pausenziele wandern mit, der „auto"-Wert dahinter richtet sich danach nach der
Muskelgruppe der neuen Übung).

Abgedeckt durch `test-pause.js` (9 Fälle Aufwärmblock-Regel) und
`test-pause-rundlauf.js` (Vorlage → Training → Plan-Abgleich → Vorlage, plus
Altbestand ohne die neuen Felder).

## 5. Datenmodell (localStorage `kraftlog-state-v1`)

```js
{
  schemaVersion: 1,
  settings: {
    theme: 'auto'|'hell'|'dunkel', sound: true, vibration: true,
    benachrichtigung: true,            // lokale Notification am Pausenende
    hintergrundSignal: false,          // Opt-in: stille Tonspur (unterbricht Musik)
    coach: true,                       // Coach-Empfehlungen an/aus
    neele: false,                      // Neele-Modus (ab v46), siehe Abschnitt 9c
    restCompound: 180, restIsolation: 90,   // Klassik-Modus-Pausen (Coach aus)
    incUpper: 2.5, incLower: 5,             // Klassik-Modus-Inkremente
    lastExport: null, groesseCm: null,      // Export-Erinnerung (7 Tage), BMI
    strava: { workerUrl, clientId, refreshToken, accessToken, accessBis, athlet, autoPost },
    push:   { aktiv: false, sub: null },    // sub = PushSubscription.toJSON()
    rehaPush: { aktiv: true, zeit: '08:00' }, // Erinnerung an den Morgen-Check
    trainer: { an: false, stand: { [workoutId]: abdruck }, planStand, zuletzt }   // Senden an die Mac-App, Abschnitt 12b
  },
  customExercises: [ { id: 'cu-…', name, mg, eq, compound, mgOk? } ],   // mgOk = Zuordnung von Hand bestätigt
  exerciseSettings: { [exId]: { restSec?, notiz?,
                       schritt1?: true|false,    // Neele-Modus: Antwort auf „Schritt von 1 kg möglich?"
                       periode?: { aktiv, basis, saetze, reps, seit } } },   // Overrides pro Übung
                                          // periode = 4-Wochen-Block, `seit` immer ein Montag
  templates: [ { id: 't-…', name, createdAt,
                 exercises: [ { exId, restSec|null,
                                sets: [ { reps, kg?, warmup? } ] } ] } ],
  wochenplan: { mo|di|mi|do|fr|sa|so: templateId },        // fehlender Tag = Ruhetag
  workouts: [ { id: 'w-…', templateId|null, name, startedAt, finishedAt, notiz, stravaId?,
                exercises: [ { exId, repMin, repMax, notiz,
                               sets: [ { kg, reps, rpe|null, warmup, doneAt, restSec|null, restZiel? } ] } ] } ],
  runs: [ { id: 'r-…', startedAt, distanzKm, dauerSec, notiz, stravaId? } ],
  activeWorkout: null | { …wie workout, Sätze mit done-Flag,
                          rest: null|{ startedAt, targetSec, exIdx, setIdx, signaled } },
  bodyweight: [ { date: 'YYYY-MM-DD', kg } ],
  reha: { [muskelgruppe]: { aktiv, seit, stufe: 1..4, stufeSeit, basis: 0..10 } },
  rehaLog: [ { ts, mg, typ: 'uebung'|'morgen', wert: 0..10, exId|null, workoutId|null } ],
  rehaInit: false,       // Erstbelegung (Beine an) ist gelaufen
  periodInit: false      // Erstbelegung der Periodisierung (Bankdrücken) ist gelaufen
}
```

Wichtige Konventionen: Pläne speichern **exakte Soll-Wiederholungen pro Satz** (keine
Bereiche) und optional feste Gewichte pro Satz (leer = Auto-Vorbelegung vom letzten Mal);
`warmup`-Sätze zählen nirgends als Arbeitsvolumen. `restSec` in einem gespeicherten Satz
ist die **tatsächlich gemessene** Pause nach diesem Satz. `restZiel` (ab v48 auch im
gespeicherten Satz, nur wenn gesetzt) ist die Vorgabe von damals; „Übungen, Sätze und Werte
übernehmen" braucht sie, damit die Pausen je Satz im Plan stehen bleiben.

**Zwei Schreibweisen (ab v48).** Safari misst seine 5 MB am ganzen Text: Steht darin nur
ein Zeichen außerhalb von Latin-1 (ein „Anführungszeichen" genügt), zählt jedes Zeichen
doppelt, und es passen nur 2,6 Mio. statt 5,2 Mio. Zeichen hinein (nachgemessen in WebKit).
Scheitert das Schreiben, schreibt der Umschlag um `localStorage` am Anfang von `app.js`
denselben Inhalt noch einmal mit `\uXXXX` (`schmal()`). Für `JSON.parse` ist das dasselbe, auch
ältere Versionen lesen es. Er heißt absichtlich wie das Original, damit kein Schreibweg an ihm
vorbeigeht.

**Voller Speicher (ab v48).** `save()` schluckt den Fehler, damit kein Training abbricht. Nach
Haken und Trainingsende sieht `speicherPruefen(marke)` nach, ob die eben geschriebene Marke
wirklich im Speicher steht (in einer der beiden Schreibweisen). Wenn nicht: Hinweis auf Start,
Profil und Daten, der über `sicherung-oeffnen` zum Export führt. Liegt noch ein altes Backup da,
bietet *Daten und Backup* an, es zu löschen; das halbiert den Platzbedarf.

**Datumstexte (ab v48)** baut `datumText()` von Hand statt über `toLocaleDateString()`: In
Safari war das der teuerste Teil des Verlaufs. `test-bedienung.js` vergleicht sie über fünf Jahre
mit `Intl`.

## 6. Die fünf Tabs

Reihenfolge in der Tab-Bar: **Profil · Verlauf · Start (Mitte, hervorgehoben) · Übungen · Daten**.

1. **Start** — Trainings-Hub. Oben die Heute-Karte (`heuteKarte()`): laufendes Training mit
   „Fortsetzen", sonst Plan des Tages, „Erledigt" oder Ruhetag. Darunter die Wochenleiste
   (`wochenStreifen()`, führt zum Wochenplan samt Coach-Hinweisen), das Grid der eigenen Pläne
   (jede Kachel mit ⋯-Menü — Bearbeiten startet nie versehentlich ein Workout), „Freies
   Training" und „Lauf eintragen". Untersichten: Planliste (Mehrfachauswahl →
   Löschen/Exportieren), Plan-Editor, Wochenplan, aktives Workout.
2. **Verlauf** — chronologische Liste aus Krafttrainings **und** Läufen, monatsweise
   gruppiert, mit Dauer/Volumen/PR-Badges; Detailansicht mit Satzliste, Notizen,
   Strava-Post-Button; voller Editor (Name, Datum, Uhrzeit, einzelne Sätze).
3. **Übungen** — Suche + Filter-Chips (Muskelgruppe/Equipment), eigene Übungen anlegen.
   Übungs-Detail: PR-Kacheln, drei SVG-Charts (e1RM-Verlauf, Top-Satz-Gewicht, Volumen
   pro Einheit; bei Körpergewichtsübungen Wiederholungen), Pausen-Override, Notiz,
   Historie.
4. **Profil** — Dashboard: Kacheln (Trainings gesamt/diese Woche, Volumen und PRs der
   letzten 30 Tage, Lauf-Kilometer), Wochenvolumen-Balkenchart je Muskelgruppe (12
   ISO-Wochen, umschaltbar Sätze/Tonnage), Trainings pro Woche, letzte PRs.
5. **Daten** — Körpergewicht (Chart mit 7-Tage-Trend, BMI) und Größe, darunter fünf
   Unterseiten (`datenSub`, `DATEN_SEITEN`): *Darstellung und Signale* (Design, Goku, Haptik,
   Ton, Benachrichtigung, Signal bei gesperrtem Handy) · *Coach und Training* (Coach-Schalter
   samt Klassik-Parametern, Neele-Modus) · *Reha-Modus* (im Neele-Modus ausgeblendet) ·
   *Strava und Pausen-Push* (`datenVerbindungenHtml()`, hier gehören auch weitere
   Worker-Funktionen hin) · *Daten und Backup* (JSON-Export/-Import, Strong-Import, Backup
   wiederherstellen, alles löschen).

## 7. Workout-Maschine und Pausen-Timer

- **Start:** Aus Plan oder frei. Jeder Arbeitssatz wird vorbelegt: expliziter Planwert
  schlägt den entsprechenden Satz der letzten Einheit.
- **Satz abhaken (`checkSet`)** ist der zentrale Moment: validiert Eingaben, entsperrt
  iOS-Audio (Nutzer-Geste), finalisiert die **laufende Pause als gemessene `restSec`
  des Vorsatzes**, prüft PRs gegen die gesamte Historie (Toast + Konfetti), startet die
  neue Pause (`rest`-Objekt mit Timestamps) und plant den Push-Weckruf.
- **Pausenziel-Hierarchie:** Plan-Override → Übungs-Override → Coach-Wert der
  **Muskelgruppe** (bzw. Klassik-Pauschale). Timer-Bar: Fortschrittsbalken, „+30 s",
  „Skip", „Los!" (exakte Pausenmessung). Am Ziel: Gong + Vibration + lokale
  Notification (siehe Abschnitt 8).
- **Aufwärmsätze starten keine Pause.** Zwischen den Rampensätzen pausiert man kurz
  nach Gefühl; ein Timer mit vollem Pausenziel hätte hier den Gong ein halbes Dutzend
  Mal pro Übung ausgelöst. `checkSet` überspringt bei `s.warmup` das Anlegen von
  `aw.rest` und beendet eine laufende Pause samt Push-Weckruf. Wer doch eine will:
  „Pause starten" in der Timer-Leiste.
- **Editieren während des Trainings:** Sätze überall einfügen/löschen (der
  Pausen-Zeiger wird per Index-Korrektur bzw. Objekt-Identität gerettet), Übungen
  hinzufügen, Aufwärmsatz-Flag pro Satz, Notizen **pro Übung**, Aufwärm-Rechner.
- **Reihenfolge ändern** (`woExVerschieben` / `reihenfolgeSheetHtml`): Welche Übung wann
  drankommt, entscheidet oft erst das Gerät, das frei wird. Das Sheet „Reihenfolge
  ändern…" (aus dem Trainings-⋯ und aus dem Übungs-⋯) sortiert die Übungen per ▲/▼;
  abgehakte Sätze wandern mit ihrer Übung mit. Alles, was auf einen Übungs-Index zeigt
  (laufende Pause, Satz-Auswahl), wird beim Tausch mitgezogen. Gespeichert wird die
  neue Reihenfolge über den Plan-Abgleich am Trainingsende: `planUpdateDiff` vergleicht
  die Reihenfolge mit, ein reines Umsortieren gilt deshalb als Struktur-Abweichung und
  „Struktur und Werte übernehmen" schreibt sie in den Plan zurück.
- **Aufwärm-Rechner** (`computeWarmup`): prozentuale Rampe aufs Arbeitsgewicht,
  2,5-kg-Raster, feste Länge je Muskelgruppe (`WARMUP_GROSS` / `WARMUP_RAMPEN`):
  große Gruppen (Beine, Gesäß, Brust, Rücken) 3 Sätze — 50 %×8, 70 %×4, 85 %×2;
  alle übrigen (Schultern, Arme, Waden, Core) 2 Sätze — 50 %×8, 75 %×4.
  Kein Satz unter der leeren Stange (20 kg / SZ 10 kg), keiner auf/über dem
  Arbeitsgewicht — bei leichten Gewichten fallen Sätze deshalb von selbst weg.
  Verfügbar im Plan-Editor und im laufenden Training.
- **Beenden:** Nur abgehakte Sätze werden gespeichert; liegt der letzte Satz > 30 min
  zurück, wird die Dauer auf dessen Zeitpunkt gedeckelt (liegengelassene Trainings).
  Danach ggf. Auto-Post zu Strava und **Plan-Abgleich**: weicht das Training vom Plan
  ab, fragt die App „Plan aktualisieren?" — Optionen: Original behalten / nur Werte
  übernehmen / (bei Struktur-Abweichung zusätzlich) Struktur und Werte übernehmen. Ab v48 ist
  „Plan so lassen" der betonte Knopf, sobald etwas ausgelassen wurde: Übernehmen würde es aus
  dem Plan streichen.
- **Minimieren:** Das laufende Training lässt sich verlassen (ganze App nutzbar);
  ein schwebender „‹ Zurück zum Training"-Button mit Live-Dauer bleibt sichtbar.
  Nach App-Neustart: Fortsetzen-Dialog.

## 8. Signalwege am Pausenende (das Musik-Problem)

Drei sich ergänzende Wege, bewusst so gebaut, dass **laufende Musik nicht stoppt**:

1. **In der App (Vordergrund):** der **Gong** (Undertaker-Bell, 3,6 s, mono, als
   MP3-Data-URI in `timer.js` eingebettet — die App bleibt damit offline-tauglich und
   die Single-File-Variante lädt nichts nach) + Vibration + lokale Notification. Er
   läuft über ein Audio-Element und tönt deshalb auch im Hintergrund, solange die
   Audio-Session gehalten wird. Darf er nicht spielen (Autoplay-Sperre), springt die
   **synthetische WebAudio-Glocke** ein (zwei Anschläge, 660 Hz + Obertöne 1320/1980 Hz,
   exponentieller Ausklang) — das Pausenende geht nie lautlos vorbei. Über die
   **Audio Session API** (Safari 17+) läuft die App im Modus `ambient` (mischt sich mit
   Musik) und wechselt nur fürs Signal kurz auf `transient`.
   Beide Signal-Elemente werden in derselben Nutzer-Geste entsperrt (erster Satz-Haken
   bzw. Start einer freien Pause) — iOS merkt sich die Freigabe pro Element.
2. **Opt-in „Hintergrund-Signal":** stille WAV-Schleife im Modus `playback` hält die
   App bei gesperrtem Gerät wach — unterbricht dafür die Musik (iOS-Einschränkung),
   deshalb standardmäßig aus und ehrlich beschriftet.
3. **Pausen-Push (empfohlener Weg für gesperrtes Gerät):** Beim Abhaken schickt die App
   `{subscription, delaySec}` an den Cloudflare Worker; der stellt einen
   Durable-Object-Alarm und sendet bei Ablauf eine **payloadlose, VAPID-signierte
   Web-Push-Nachricht** an Apples/Googles Push-Dienst. Das iPhone klingelt auch
   gesperrt, Musik läuft weiter. „Los!"/Trainingsende storniert den Weckruf.
   Standard-Wachhalten im Vordergrund ist zusätzlich ein Screen Wake Lock.

## 9. Der Coach (coach.js) — evidenzbasiertes Regelwerk

Vollständig offline und deterministisch. **Zwei getrennte Achsen** — das ist der
wichtigste Punkt an diesem Modul:

**1. Satzpause hängt an der Muskelgruppe** (`PAUSEN`), nicht an der Übungskategorie.
Entscheidend ist, wie viel Masse und Systemermüdung im Spiel ist, nicht ob die Übung
ein- oder mehrgelenkig ist: ein Beinstrecker braucht mehr Luft als ein Curl, obwohl
beides Isolation ist. Verbund und Isolation derselben Gruppe bekommen deshalb
denselben Wert.

| Pause | Muskelgruppen |
|---|---|
| **3:30** (210 s) | Beine, Gesäß |
| **3:00** (180 s) | Brust, Rücken, Bauch/Core |
| **2:30** (150 s) | Schultern, Bizeps, Trizeps, Waden, Unterarme |

`PAUSE_MIN = 150` ist eine harte Untergrenze — auch eine unbekannte Muskelgruppe
(eigene Übung mit fremdem `mg`) fällt auf 2:30, nie darunter. Die frühere Staffelung
lief über die Kategorie und endete bei 90 s für kleine Muskeln; das ließ in der Praxis
zu wenig Leistung für den nächsten Satz übrig.

**2. Wiederholungen und Steigerung hängen an der Kategorie** (`KATEGORIEN`,
Verbund/Isolation × Unterkörper/Oberkörper bzw. große/kleine Muskelgruppe).
Die Rep-Werte sind **nur Rückfallwerte**, wenn der Plan keine Satzziele vorgibt:

| Kategorie | Reps | Steigerung | Deckel | Raster |
|---|---|---|---|---|
| Unterkörper-Grundübung | 5–8 | 5 % | 2,5–10 kg | 2,5 kg |
| Oberkörper-Grundübung | 5–8 | 2,5 % | 2,5–5 kg | 2,5 kg |
| Isolation, große Muskelgruppe | 8–12 | 2,5 % | 2,5–5 kg | 2,5 kg |
| Isolation, kleine Muskelgruppe | 8–12 | 2 % | 1,25–2,5 kg | 1,25 kg |

### Bewertungslogik (2026-08 neu geschrieben)

Die Vorgängerfassung hatte zwei Konstruktionsfehler, die offensichtlichen Unsinn
empfohlen haben, und beide sind hier der Grund für die jetzige Struktur:

1. Sie prüfte `ws.every(reps >= repMax)` und erhöhte dann sofort. Bei einem Plan
   2 × 5 hieß das: zweimal 5 Wdh. → mehr Gewicht. Kein Bestätigungskriterium,
   keine Berücksichtigung, **wie schwer** die 5 Wdh. waren.
2. Sie wertete jeden Satz unter `repMin` als Einbruch. 10/8/5 bei gleicher Last
   ergab „3 × 6 zurückerobern" — eine **Reduktion**, obwohl der Top-Satz 10 Wdh.
   lieferte.

Deshalb laufen jetzt **zwei unabhängige Achsen**:

- **Leistungsachse — nur der Top-Satz** (`topSatz()`: höchste Last, bei Gleichstand
  meiste Wdh.). Er entscheidet über die Last. Spätere Sätze tragen Ermüdung mit sich
  und sagen über die Tragfähigkeit der Last nichts aus.
- **Ermüdungsachse — Wiederholungsabfall** (`abfallAnalyse()`, nur über Sätze mit
  **gleicher** Last, damit eine geplante Pyramide nicht als Abfall zählt).
  Schwellen analog zum Velocity Loss: ≤ 25 % normal, > 25 % auffällig, > 40 % stark.
  Ein Abfall ist ein **Ermüdungs**signal (Pause, Anlauf im ersten Satz) und führt
  **nie** zu einer Lastreduktion.

Zwei getrennte Schwellen statt einer, sonst wird ein echter Bereich falsch gelesen:
`ziel = repMax` (ab hier ist Steigerung ein Thema), `boden = repMin` (erst darunter
ist das Ziel **verfehlt**). Bei festem Satzziel fallen beide zusammen; im Bereich
6–8 sind 7 Wdh. Zwischenstand, kein Einbruch.

**Steigerung setzt einen Reserve-Nachweis voraus** — „Ziel getroffen" allein reicht
nie (in allen drei APRE-Varianten liegt „Ziel getroffen" im Halten-Band, erhöht wird
ab 2 Wdh. darüber). Zwei gleichwertige Wege:

- **über RPE:** `(topReps − ziel) + RIR ≥ 2`, mit `RIR = clamp(10 − RPE, 0, 5)`
- **ohne RPE:** Ziel in **zwei aufeinanderfolgenden** Einheiten bei ≥ gleicher Last

RPE ist damit **Modifikator, nie Voraussetzung** — RIR-Schätzungen sind nur nahe am
Versagen belastbar, deshalb der Deckel bei 5.

`empfehlung()` entscheidet in dieser Reihenfolge:

1. **Last trägt nicht** (`dU ≤ weg`) → Reduktion, **am Ausmaß bemessen**: ~3 % je
   fehlender Wdh., gedeckelt auf 5–15 %. (Vorher pauschal −10 %, was bei 2 von 8
   Wdh. viel zu wenig war.)
2. **Ziel verfehlt** (`dU < 0`) → zweimal in Folge bei ≥ gleicher Last: Deload;
   sonst halten. Auch dauerhaftes Verfehlen um **eine** Wdh. löst aus — sonst gäbe
   es für Stagnation keine Ausfahrt.
3. **Steigerung gebremst** → Nachweis liegt vor, aber der Satzabfall ist **neu**
   stark (> 40 %, letztes Mal nicht) oder das Gesamtvolumen ist > 10 % eingebrochen.
   Dann eine Einheit halten und die Ermüdung verteilen. Ein **dauerhaft** starker
   Abfall bremst nicht — das ist dann der Trainingsstil, und die Last stünde sonst
   für immer still.
4. **Steigerung** → Schritt abgestuft (`dEff ≥ 5` → doppelter Schritt). Das
   Wiederholungsziel an der neuen Last wird über **e1RM zurückgerechnet**, nicht
   auf `repMin` gesetzt.
5. **Im Bereich** (`d < 0`) → doppelte Progression, +1 Wdh.
6. **Ziel erreicht, Reserve unbestätigt** → „bestätigen" (gleiche Wdh., nicht +1)
   bzw. bei zu wenig RPE-Reserve „+1 anpeilen".

**Schrittgröße** (`schritt()`) gibt **`null`** zurück, wenn selbst der kleinste
verfügbare Sprung mehr als 10 % der Last wäre — 2,5 kg auf 10 kg sind 25 % und kein
Steigerungsschritt. Dann wird über **Wiederholungen** gesteigert, und
`repsFuerSprung()` rechnet über e1RM aus, ab welcher Wiederholungszahl der Sprung
trägt. Das war die Ursache der unbrauchbaren Vorschläge bei leichten Übungen.

Zeit-/Strecken-Übungen (Plank, Farmer's Walk) sind per `hint` ausgenommen
(„Manuell steigern"). Ab v47 gilt dasselbe für Sprünge und Stufen-Übungen, siehe
Abschnitt 9d.

### Satzzahl und Satzvorgabe (ab v42)

Bis v41 hat der Coach die Satzzahl **nicht bewertet**: `ws.length` floss nur in den
Text („Unverändert 3 Sätze"). Zwei Folgen davon:

1. Der Volumenvergleich lief über die **Rohsumme** der Wiederholungen. Vier Sätze
   statt drei sahen wie Fortschritt aus, drei statt vier wie ein Einbruch — und
   `volumenBricht` bremste dann die Steigerung. Jetzt wird **pro Satz** verglichen
   (`wdhProSatz`).
2. Es gab keinen Weg, Volumen als Überlastung zu nutzen.

Die Satzzahl ist jetzt eine eigene Achse (`satzZahl()`). Sie steigt um **einen**
Satz, wenn **alle** Bedingungen gleichzeitig gelten:

- die Lastachse gibt nichts her (`typ` ist `wdh` oder `halten`),
- die Last steht seit **zwei** Einheiten,
- die Satzzahl war in beiden Einheiten **gleich** (ergibt von selbst Enes' Rhythmus
  „alle zwei Wochen ein Satz mehr" statt einer Rampe),
- der Wiederholungsabfall liegt im 25-%-Band,
- `wochenSaetze + 1 ≤ VOLUMEN[mg].max` und Satzzahl < `SATZ_MAX_UEBUNG` (= 5).

Beim `plus` und beim `deload` bleibt sie stehen — eine Stellschraube je Einheit,
sonst ist ein Rückschlag nicht auswertbar.

**Jede Empfehlung trägt jetzt einen vollständigen Satzplan** (`satzplan()`), nicht
mehr nur ein Top-Satz-Ziel. Die Wiederholungen der hinteren Sätze kommen aus dem
**eigenen** Abfall der letzten Einheit (`satzRate()`, geometrisch je Satz), gedeckelt
auf höchstens 15 % je Satz und nie unter 75 % des ersten Satzes. Ohne Historie greift
8 % je Satz — der oft zitierte Wert „zweiter Satz = 70 % des ersten" stammt aus Sätzen
**bis ans Versagen** mit kurzen Pausen und ist hier der falsche Bezug.

`flach: true` erzwingt gleiche Wiederholungen in allen Sätzen. Das gilt für Deloads,
für die Einheit, in der die Sätze zusammengeholt werden, für alle Reha-Vorgaben und
für die Periodisierung. Flache Pläne umgehen zusätzlich die „kein Rückschritt"-Regel:
Dort ist die niedrigere Vorgabe der Zweck.

`kontext` (6. Parameter von `empfehlung()`) liefert `sessionSaetze`, `wochenSaetze`
und `einheiten`; er kommt aus `coachKontext()` in app.js.

### Satzzahl ist die letzte Stellschraube (ab v45, ersetzt die Bedingungsliste oben)

Auslöser: Mit der v42-Regel bekam fast jede Übung im selben Training „+1 Satz", und
wer den Vorschlag antippte, bekam sofort den nächsten angeboten, bis fünf erreicht
waren. Ursache war zweierlei: „Last steht seit zwei Einheiten" traf auch dann zu, wenn
die **Wiederholungen** stiegen (also ganz normale doppelte Progression), und die
Bezugsgröße war die **aktuelle** Satzzahl der Karte, die sich durch das Annehmen
selbst erhöhte.

Studienlage, auf der die neue Regel steht (Bericht „Wenig Sätze oder viele", 12/2026):
Mehr Sätze bringen mehr Muskel, aber mit stark abnehmendem Ertrag (halbes Volumen
behält grob 70 %); für das 1RM flacht die Kurve ab etwa fünf Wochensätzen je Übung ab
(Pelland et al. 2026). Sätze planmäßig zu erhöhen ist bei Trainierten nicht
verlässlich besser als sie zu halten (Barsuhn et al. 2025; Enes 2024/2025 nur von 22
Wochensätzen aus). Eine Regel „erst auf fünf Sätze, dann Gewicht" ist nirgends belegt.

`satzZahl()` legt jetzt nur dann **einen** Satz dazu, wenn alles gilt:

- `typ` ist weder `plus` noch `deload`, der Wiederholungsabfall liegt im Band,
- **echtes Plateau:** über die letzten drei Einheiten (`PLATEAU_EINHEITEN`) gab es
  weder mehr Last noch mehr Wiederholungen (`fortschritt()` vergleicht Top-Last, bei
  gleicher Last die Wiederholungssumme),
- die Satzzahl war in den letzten beiden Einheiten gleich,
- die Übung hat weniger als `SATZ_PLUS_BIS` (= 4) Sätze — von Hand gesetzte fünf
  bleiben fünf, der Coach schlägt sie nur nicht mehr vor,
- `wochenSaetze + 1 ≤ VOLUMEN[mg].ziel` (effizienter Bereich, **direkte** Sätze),
- kein `kontext.plusSperre`.

**Bezugsgröße ist `kontext.satzStart`:** die Satzzahl beim Trainingsstart, von
`buildWoExercise` an der Karte eingefroren (`wex.satzStart`, wird nicht in den Verlauf
geschrieben). Annehmen ändert den Vorschlag deshalb nicht mehr; der Chip bekommt die
Klasse `steht`, sobald die Karte dem Plan entspricht (`planSteht`).

**Kontingent je Training (`coachPlan()` in app.js):** Die Empfehlungen aller Übungen
des laufenden Trainings werden in Reihenfolge gerechnet. Höchstens ein Zusatzsatz je
Muskelgruppe und `PLUS_MAX_TRAINING` (= 2) je Training; außerdem höchstens einer je
Muskelgruppe und Woche (`plusJuengst()`: in den letzten 7 Tagen hatte eine Übung der
Gruppe mehr Arbeitssätze als in ihrer Einheit davor). Wer leer ausgeht, bekommt den
Grund über `plusSperre` in den Hinweis geschrieben.

**Laufender Kraftblock (`blockLage()`):** Solange für eine Übung ein
Periodisierungsblock läuft, gibt es für die Muskelgruppen, die sie ermüdet
(`Coach.ermuedungsGruppen`, beim Bankdrücken Brust, Trizeps, Schultern), keinen
Zusatzsatz. In der Entlastungswoche des Blocks nehmen die Zubringerübungen
(`ex.mg` plus `Coach.mitMuskeln`) einen Satz heraus (`kontext.blockDeload` →
`satzMinus: true`). Antippen des Chips streicht dabei nichts, der Plan zeigt nur die
kleinere Zahl. Fehlt in der Vorwoche die Einheit ganz, hält der Block die Last
(`periodEmpfehlung`), statt weiterzusteigen.

**Mitarbeit anderer Übungen fließt in keine dieser Regeln ein** (so entschieden am
10.12.2026). `Coach.volumenZaehlen()` liefert zwar `{ direkt, indirekt, gezaehlt }`,
aber `indirekt` und `gezaehlt` (direkt + `INDIREKT_ANTEIL` × indirekt) sind reine
Anzeige für die Wochenübersicht. Dass Bizeps, Trizeps, Gesäß und Unterarme viel
mitarbeiten, steckt nur als feste, niedrigere Obergrenze in `VOLUMEN`.

Abgedeckt durch `test-saetze.js` (Regeln, Zonen, Wochen-Check) und
`test-kontingent.js` (Kontingent, Block-Regeln, der Chip-Fehler, direkte Zählweise;
zieht die Funktionen per Regex aus app.js).

### Eine Regel für den Gewichtssprung (ab v42)

Vorher bremste ein Satzabfall nur, wenn er **neu** und über **40 %** war. Ein Abfall
von 30 % ging durch, ein gleich großer an anderer Stelle nicht — daher der Eindruck,
der Trainer sei unstimmig. Jetzt gilt überall dasselbe: Der Sprung braucht
**(1) nachgewiesene Reserve** und **(2) Sätze im 25-%-Band**. Einzige Ausnahme, und
sie ist selbst eine Regel: Liegt der Abfall **zwei Einheiten in Folge** außerhalb des
Bandes, ist er die Arbeitsweise und bremst nicht mehr.

Zweiter Teil derselben Unstimmigkeit: **RPE wird am LETZTEN Satz mit der Top-Last
abgelesen** (`letzterMitLast()`), nicht am ersten. RPE 8 im frischen ersten Satz
reichte vorher für den Nachweis, obwohl der letzte Satz am Limit lag — das war das
„sobald ich 6 Wiederholungen geschafft habe, geht es hoch". Fehlt dort ein Wert, gilt
ersatzweise der des Top-Satzes.

**Form einer Empfehlung:** `{ typ, kg, reps, saetze, plan, planText, text, grund, hinweis }`.
`plan` ist die Liste `[{ kg, reps }]` über **alle** Arbeitssätze; `planText` ist die
zweite Zeile des Chips („4 × 105 kg · 4/4/4/4 Wdh.").

- `text` ist der Chip im Training und nennt **immer Gewicht und Wiederholungsziel**
  („Deload: 72,5 kg × 10 Wdh. (−9 %)"). Eine nackte kg-Zahl ließ offen, woran man
  merkt, ob der Vorschlag aufgegangen ist — beim Deload war das der eigentliche
  Stolperstein: −10 % bis ans Versagen geprügelt ist kein Deload.
- `reps` füllt beim Tippen auf den Chip (`prog-apply`) die offenen Arbeitssätze mit,
  nicht mehr nur `kg`.
- `hinweis` sind Paare `[Was, Wie]` — Gewicht / Wiederholungen / Sätze / Anstrengung
  (RIR-Vorgabe) / Danach. Das „Warum?"-Sheet zeigt sie als **„So setzt du das um"**
  über der Begründung: im Training will man zuerst wissen, was zu tun ist.
- `grund` ist die Herleitung, weiterhin mit realem Prozentsatz.
- Der Deload hat einen eigenen `typ` (`'deload'`) und damit eine eigene Chip-Farbe
  (rot statt orange) — er ist der einzige Vorschlag, der Gewicht **wegnimmt**, und darf
  nicht wie ein normales „halten" aussehen.

Der **Klassik-Modus** (Coach aus, in `progressionFor`) behält seine eigenen
Steigerungsschritte aus den Einstellungen (`incLower`/`incUpper`) — „Klassik" heißt:
du legst die Schrittgröße selbst fest, nicht: die Beurteilung darf falsch sein.
Er nutzt deshalb dieselbe Bewertungslogik: Top-Satz statt schwächstem Satz und
Reserve-Nachweis (RPE oder zweite Einheit) vor dem Sprung.

### Periodisierung (`periodEmpfehlung`, ab v42)

Der reaktive Coach kennt keinen **geplanten** Ermüdungsauf- und -abbau — genau den
braucht man vor einem Rekordversuch. Deshalb je Übung optional ein 4-Wochen-Block:

| Woche | Last | Schema | RPE (letzter Satz) | Pause |
|---|---|---|---|---|
| 1 Einstieg | Basis | n × r | 7,5–8 | Coach-Pause + 30 s |
| 2 Steigerung | Basis + 1 Schritt | n × r | 8,5 | Coach-Pause + 30 s |
| 3 Peak | Basis + 2 Schritte | n × r | 9–9,5 | Coach-Pause + 90 s |
| 4 Deload | ~85 % der Peak-Last | (n−1) × (r−1) | 6–7 | Coach-Pause − 30 s |

Der „Schritt" ist **kein** fester Prozentwert, sondern derselbe `schritt()`, den der
Coach auch sonst rechnet. Für Bankdrücken (Oberkörper-Grundübung, 2,5 %) bei 105 kg
ergibt das 105 / 107,5 / 110 / 92,5 kg.

Von Block zu Block wandert die Basis um genau einen Schritt nach oben. **Woche und
Block werden allein aus `seit` gerechnet** und nirgends gespeichert: Ein Zustand, der
nur beim Trainieren fortgeschrieben wird, steht nach zwei Wochen Pause falsch da.

Die einzige Rückkopplung: In Woche 2 und 3 wird nur gesteigert, wenn die **Vorwoche
vollständig** stand (`periodErfuellt()` — alle vorgegebenen Wiederholungen bei
mindestens der vorgegebenen Last, beste Einheit der Woche zählt). Sonst bleibt die
Last der Vorwoche stehen und der Vorschlag sagt warum.

**Rangfolge der drei Regelwerke:** Reha > Periodisierung > reaktiver Coach. Reha
schützt Gewebe und darf von nichts überstimmt werden; ein Block ist die
ausdrücklichere Ansage als die Einheit-für-Einheit-Bewertung.

Zustand: `S.exerciseSettings[exId].periode = { aktiv, basis, saetze, reps, seit }`.
`seit` ist immer ein Montag (`wochenStart()`). Eingeschaltet wird je Übung im
Übungen-Tab; ab Werk läuft genau ein Block: Bankdrücken (Langhantel), 105 kg, 4 × 4.
Die Wochenpause wirkt über `restTarget()` — eine von Hand gesetzte Übungspause hat
weiterhin Vorrang.

**Wochenvolumen-Ziele** (direkte Arbeitssätze/Woche): Brust 12–18, Rücken 14–20,
Schultern 12–20, Bizeps 10–16, Trizeps 8–12, Beine 14–26, Gesäß 8–14, Bauch/Core 10–16,
Waden 0–16, Unterarme 0–12 (min 0 = optional, nur Obergrenze geprüft).

**Quellen (im Code zitiert):**

| Quelle | Wofür sie im Code steht |
|---|---|
| Robinson et al. 2024, *Sports Med* 54:2209–2231 | Nähe zum Versagen: Hypertrophie steigt mit geringerem RIR, **Kraft ist über einen weiten RIR-Bereich unverändert** → kein Grund, im niedrigen Rep-Bereich ans Versagen zu gehen |
| Mann et al. 2010, *JSCR* 24(7):1718–23 (APRE) | Abgestufte, leistungsabhängige Lastanpassung; „Ziel getroffen" = **halten**, erhöht wird ab +2 Wdh. |
| Plotkin et al. 2022, *PeerJ* 10:e14142 | Steigerung über Last und über Wiederholungen gleichwertig → Rep-Progression, wenn der Gewichtssprung zu grob wäre |
| Greig et al. 2022, *Sports Med Open* 8:9 | Autoregulation ebenbürtig zur festen Prozentvorgabe |
| Schoenfeld et al. 2017 / 2021 | Maximalkraft braucht schwere Lasten; Hypertrophie über breites Lastspektrum |
| Schoenfeld et al. 2016, Grgic et al. 2017 | Satzpausen ≥ 2–3 min |
| Velocity-Loss-Reviews (Held et al. 2022 u. a.) | ~20–25 % Leistungsverlust als Ermüdungsgrenze → Schwellen der Abfall-Achse |
| Halperin et al. 2022 | RIR-Schätzungen nur nahe am Versagen belastbar → RIR-Deckel bei 5, RPE nie Voraussetzung |
| ACSM Position Stand 2009 | Steigerungsschritt 2–10 % |
| Pelland et al. 2026, *Sports Med* 56:481–505 | Dosis-Wirkung Wochenvolumen: mehr Sätze = mehr Zuwachs, mit abnehmendem Grenznutzen → Satzzahl ist eine Progressionsachse, aber keine unbegrenzte |
| Enes et al. 2024, *MSSE* 56(3):553–63 · Enes et al. 2025, *J Sports Sci* 43(4):381–92 | Planmäßiges Satz-Hinzufügen brachte kleine Vorteile, aber von 22 Wochensätzen aus → kein Argument für eine Satz-Rampe bei niedrigem Volumen |
| Barsuhn et al. 2025, *J Appl Physiol* | Gehaltenes Volumen schlug +30 % und +60 % im 1RM, beim Muskel gleichauf → Zusatzsatz nur bei echtem Plateau |
| Remmert et al. 2026, *Sports Med* | Sättigung des Satzvolumens je Einheit (~11 Sätze je Muskelgruppe für Muskelaufbau, ~2 für Kraft) → `SATZ_SESSION_MAX`, `SATZ_PLUS_BIS = 4`, Kraftziel-Hinweis im Wochen-Check |
| Chaves et al. 2024, *Int J Sports Med* 45(7):504–10 | Last- und Wiederholungssteigerung gleichwertig (bestätigt Plotkin 2022) |
| Rhea & Alderman 2004 · Williams et al. 2017 | Periodisierte Programme schlagen nicht-periodisierte in der Maximalkraft → 4-Wochen-Block |
| Bosquet et al. 2007, *MSSE* 39:1358–65 | Tapering: Umfang senken, Intensität halten → Entlastungswoche bei ~85 % und reduziertem Umfang |

## 9b. Reha-Modus (ab v40)

Der normale Coach kennt genau ein Bremssignal: **nachlassende Leistung**. Nach einer
Verletzung kommt das entscheidende Signal aber vorher und aus einer anderen Richtung —
aus dem Gewebe. Muskulatur ist nach Wochen wieder belastbar, Sehnengewebe braucht Monate.
Wer nur auf Wiederholungen schaut, steigert deshalb so lange weiter, bis es wieder wehtut.

Der Reha-Modus legt eine **zweite Achse** über die Bewertung. Er wird pro Muskelgruppe
eingeschaltet (`S.reha[mg].aktiv`); alle anderen Gruppen laufen völlig unberührt weiter —
eine Reha an den Beinen ändert an der Waden-Empfehlung nichts.

**Er kann nur bremsen, nie beschleunigen.** `rehaEmpfehlung()` ruft intern `empfehlung()`
auf und dämpft deren Ergebnis. Für eine Laststeigerung müssen **beide** Achsen grün sein.

### Die Ampel (`rehaAmpel`)

Aus zwei Eingaben: Schmerz 0–10 während/nach der Übung und dem Zustand am **Morgen
danach**, verrechnet gegen den persönlichen Ausgangswert (`basis`).

| Ampel | Bedingung | Folge |
|---|---|---|
| grün | Schmerz ≤ 3 **und** Morgen-Delta ≤ 0 | Steigerung erlaubt, Schritt auf 5 % gedeckelt |
| gelb | Schmerz 4–5 **oder** Morgen-Delta +1 | Belastung wiederholen, keine Steigerung |
| rot | Schmerz > 5 **oder** Morgen-Delta ≥ +2 | Last −20 %, Isometrie-Empfehlung |
| unbekannt | keine Rückmeldung eingetragen | halten — eine fehlende Angabe gilt nie als „gut" |

Der Morgen-Check ist das schärfere Signal: Sehnengewebe reagiert **verzögert**, die
Überlastung von heute zeigt sich morgen früh. Deshalb zählt eine Einheit ohne Morgen-Check
auch nicht in die grüne Serie, die den Stufenwechsel freischaltet.

### Die vier Stufen (`REHA_STUFEN`)

Aus dem PTLE-Programm (Breda et al. 2021) auf das übertragen, was eine Trainings-App
steuern kann — Last, Wiederholungen, Sätze, Tempo. Stufe 3 des Originals (Plyometrie) ist
keine Hantelarbeit und steht als Hinweis in Stufe 4, nicht als eigene Vorgabe.

| Stufe | Name | Wdh.-Ziel | Kern |
|---|---|---|---|
| 1 | Beruhigen | 12–15 | Isometrie 5 × 45 s @ ~70 % MVC, Last steht still |
| 2 | Aufbau | 10–15 | HSR-Einstieg (~15RM), Tempo 3 s/3 s |
| 3 | Kraft | 6–10 | HSR-Endpunkt (~6RM) — erst hier liegt die Last im Dehnungsfenster |
| 4 | Rückkehr | Plan/Coach | Normale Ziele, Ampel läuft nur noch mit |

Wechsel erst nach **≥ 7 Tagen in der Stufe und 3 Einheiten in Folge grün**
(`rehaStufenCheck`). Der Modus schlägt ihn vor, ausgelöst wird er von Hand.

### Was der Modus konkret ändert

- **Schrittgröße** auf 5 % gedeckelt, **abgerundet** (5 % sind eine Obergrenze, keine
  Zielgröße) — und nie der Doppelschritt aus der APRE-Logik.
- **Wiederholungsziele** kommen aus der Stufe statt aus Plan/Kategorie (außer Stufe 4).
- **Nur eine Stellschraube pro Schritt**: steigt das Gewicht, bleiben Sätze und
  Wiederholungen stehen. Sonst ist ein Rückschlag nicht zuordenbar.
- **Tempo 3 s hoch / 3 s runter** steht in jedem Hinweis — das ist der Wirkstoff.
- **Sehnen-Belastungszeit** (`rehaTut`): Arbeitssätze ≥ 70 % der Top-Last × Wdh. × 6 s,
  pro Woche summiert und gegen 180–300 s gestellt. Leichte Sätze zählen nicht mit.

Bewusst **nicht** implementiert: der Acute:Chronic Workload Ratio. Er ist mathematisch
gekoppelt, ohne kohärente kausale Deutung und als Vorhersage nicht brauchbar
(Impellizzeri et al. 2020). Statt eines Quotienten steht hier ein schlichter Deckel.

### Wo er in der Oberfläche auftaucht

| Ort | Was |
|---|---|
| Übungskarte | Tag „Reha · Stufe N", Rückmeldungszeile mit Ampel, sobald ein Arbeitssatz steht |
| nach dem letzten Arbeitssatz | Schmerz-Sheet (Skala 0–10, farbcodiert nach den Schwellen) — genau einmal pro Übung und Tag |
| Startseite | Morgen-Check-Karte, wenn gestern trainiert und heute noch nichts eingetragen |
| Profil | Eigener Abschnitt zwischen Kopfkacheln und Wochenvolumen: Ampelkarte, vier Kennzahl-Kacheln (letzte Belastung, grüne Serie, Sehnenzeit/Woche, Tage in Stufe), Schmerzverlauf als Liniendiagramm, offener Check als Knopf |
| „Warum?"-Sheet | Ampelkarte mit Begründung, Wochenbilanz der Belastungszeit, Reha-Quellen |
| Daten → Reha-Modus | Aktive Gruppen mit Ampel, Detail-Sheet (Stufe, Ausgangswert, Verlauf), Ein-Tap-Aktivierung für jede Muskelgruppe |

### Morgen-Erinnerung (Push)

Der Morgen-Check ist nur am Morgen danach etwas wert. Er kommt deshalb als Push —
**nur wenn wirklich etwas ansteht**: am Morgen nach einer Reha-Einheit. Eine Meldung,
die jeden Tag kommt, wird nach einer Woche ungelesen weggewischt, und damit auch die,
auf die es ankommt.

`rehaMorgenPushPlanen()` prüft, ob am Vortag des nächsten Erinnerungszeitpunkts eine
Reha-Einheit lag und für den Zieltag noch kein Morgen-Wert existiert. Trifft beides zu,
wird geplant, sonst **storniert** — die Funktion ist idempotent und wird an vier Stellen
aufgerufen: App-Start, Trainingsende, nach dem Eintragen eines Schmerzwerts und nach dem
Eintragen des Morgen-Werts.

Ohne eingerichteten Pausen-Push gibt es keinen Weckruf aufs gesperrte Telefon; die Karte
auf Startseite und Profil bleibt dann der Weg. Der Einstellungsbereich sagt das explizit.

Ohne Opt-in `pushInhalt` nennt die Meldung **keine Muskelgruppe** — der Text verlässt das
Gerät sonst (verschlüsselt) Richtung Push-Dienst.

### Quellen des Reha-Regelwerks

| Quelle | Wofür sie im Code steht |
|---|---|
| Silbernagel et al. 2007, *Am J Sports Med* 35(6):897–906 | Pain-Monitoring-Modell: Schmerz ≤ 5/10 erlaubt, Rückkehr zum Ausgangsniveau am Morgen danach → Schwellen der Ampel. Schonung war der Belastung **unterlegen** |
| Breda et al. 2021, *Br J Sports Med* 55(9):501–509 | Stufenmodell und Progressionskriterium Schmerz ≤ 3/10 + ≥ 1 Woche je Stufe |
| Kongsgaard et al. 2009, *Scand J Med Sci Sports* 19(6):790–802 | Heavy Slow Resistance: Tempo 3 s/3 s, 15RM → 6RM über 12 Wochen → Wdh.-Ziele der Stufen |
| Tsai et al. 2024, *Sci Rep* 14:6875 | 180–300 s hochgespannte Belastungszeit pro Woche; Verteilung auf 2,5–5 Einheiten nachrangig → `rehaTut` |
| Arampatzis et al. 2020, *Front Physiol* 11:723 | Dehnungsfenster 4,5–6,5 % über ~3 s → Begründung für „schwer und langsam" statt leicht |
| Rio et al. 2015, *Br J Sports Med* 49(19):1277–83 | Isometrie senkt Sehnenschmerz ~45 min ohne Kraftverlust → Werkzeug der Stufe 1 und der roten Ampel |
| Liu, Li & Yang 2026, *BMC Sports Sci Med Rehabil* | Netzwerk-Metaanalyse: **keine** Übungsform der HSR überlegen → der Modus schreibt keine exotische Übungsform vor |
| Buist et al. 2008; Impellizzeri et al. 2020 | Die 10-%-Regel und der ACWR halten der Prüfung nicht stand → schlichter 5-%-Deckel statt Quotient |

## 9c. Neele-Modus (ab v46)

Ein Schalter unter Daten ▸ Training (`S.settings.neele`). Er passt die App an Neele an,
die sie auf ihrem eigenen Handy nutzt — jede Installation hat ihren eigenen Speicher,
ihre Daten sind damit von selbst getrennt. **Der Schalter ändert nur Verhalten und
Anzeige.** Er löscht nichts und lässt sich jederzeit zurücknehmen.

### Warum es keine eigene Coach-Logik für Frauen gibt

| Frage | Befund | Folge |
|---|---|---|
| Aufbau | Muskelzuwachs relativ zum Ausgangswert gleich (Refalo et al. 2025, 29 Studien). Kraft im Unterkörper gleich, im Oberkörper relativ größerer Zuwachs bei Frauen (Roberts et al. 2020) | Reserve-Nachweis, Plateau-Regel und Zurücknehmen bleiben unverändert |
| Volumen | Mehr Einheiten/Wochenvolumen wirken auch bei Frauen (Hagstrom et al. 2020; Molinari et al. 2024); Geschlecht verbessert die Dosis-Vorhersage kaum (Swinton et al. 2024) | Gleiche Bereiche in `VOLUMEN`, gleicher Wochen-Check |
| Wdh. je Last | Geschlecht verändert die Beziehung Last ↔ Wiederholungen nicht klar (Nuzzo et al. 2024) | e1RM-Rückrechnung bleibt |
| Erholung im Satzwechsel | Bankdrücken 5er-Sätze, 75 %, 90 s Pause: Frauen 58 Wdh., Männer 30; Erholung über 72 h gleich (Nuckols et al. 2026). Übersicht über 34 Studien: meist kaum Unterschied, sonst ermüden Männer stärker, v. a. bei kurzen Pausen (Amdi et al. 2025) | Pausenziele 30 s kürzer |
| Zyklus | Kein belastbarer Einfluss der Phase auf Kraft oder Aufbau (Colenso-Semple et al. 2023, 2025); Training nach Zyklusphase ohne Vorteil (RCT 2026, 24 Frauen) | **Bewusst keine Zyklus-Steuerung** |

Nicht verwendet: Barbalho et al. 2019 („5–10 Wochensätze reichen bei trainierten
Frauen") — die Daten der Arbeitsgruppe wurden als unplausibel beanstandet.

### Was der Modus ändert

1. **Reha ruht.** `rehaFuer()` liefert im Modus nichts; damit entfallen Reha-Tag,
   Schmerz-Sheet, Morgen-Check, Profil-Abschnitt und die Morgen-Erinnerung
   (`rehaMorgenPushPlanen()` storniert sich). Der Reha-Bereich in Daten ist
   ausgeblendet. Hintergrund: `rehaInit` schaltet bei **jeder** frischen Installation
   eine Reha für die Beine ein — das ist Oles Knie, nicht Neeles.
2. **Periodisierung ruht.** `periodFuer()` liefert nichts; `kraftzielUebungen()` ist
   leer, der Kraftziel-Punkt im Wochen-Check entfällt, `blockLage()` sperrt nichts.
   Hintergrund: `periodInit` startet ab Werk einen Bank-Block bei 105 kg.
3. **Pausenziele 30 s kürzer** (`Coach.NEELE_PAUSE_DELTA`, über `pauseDelta()` an
   `Coach.pauseFuer/pauseInfo(ex, delta)`): Beine/Gesäß 3:00, Brust/Rücken/Core 2:30,
   kleine Gruppen 2:00. Untergrenze `PAUSE_BODEN = 120`. Von Hand gesetzte Pausen
   (Plan, Übung, Satz) haben weiter Vorrang; im Klassik-Modus (Coach aus) gilt der
   Abschlag nicht.
4. **Die 1-kg-Frage** (Oles Vorschlag, 10.12.2026): Das Studio hat nicht überall feine
   Gewichte, also wird nicht geraten, sondern gefragt — aber **nur dort, wo es etwas
   ändert**. Maßstab ist die Grenze, die der Coach ohnehin hat: Ein Gewichtsschritt
   trägt, solange er höchstens 10 % der Last ist (`schritt()`). Bei Beinpresse,
   Kniebeuge oder Bankdrücken ab 25 kg passt der normale 2,5-kg-Schritt — dort wird
   **nie** gefragt, der Coach rechnet wie im Ole-Modus. Nur die beiden Ergebnisse des
   Zweigs „kein tragfähiger Schritt" in `empfehlungKern` tragen `grobPct` (so viel
   Prozent wären 2,5 kg auf diese Last; typisch Curls, Seitheben, Trizeps am Kabel).
   Steht so ein Vorschlag an und hat die Übung noch keine Antwort, zeigt die Karte
   unter dem Chip „2,5 kg mehr wären hier ein Sprung von rund 21 %. Geht bei dieser
   Übung ein Schritt von 1 kg?" (`schrittFrageOffen`). Die Antwort liegt in
   `S.exerciseSettings[id].schritt1` und ist in den Übungs-Einstellungen änderbar
   (dort ersetzt die Zeile im Modus den Periodisierungs-Abschnitt; über diesen
   Schalter lässt sich der 1-kg-Schritt auch bei einer Übung einschalten, bei der
   nie gefragt wurde).
   - **Ja** → `coachEx()` reicht die Übung mit `raster: 1` an den Coach;
     `rasterFuer()` nimmt das vor der Geräte-Tabelle. Die Plus-/Minus-Knöpfe gehen
     für diese Übung in 1-kg-Schritten (`kgSchritt`).
   - **Nein** → unverändert das 2,5-kg-Raster: Der Coach steigert zuerst über
     Wiederholungen (`typ: 'wdh'`) und nimmt den groben Sprung erst, wenn die
     Wiederholungen ihn tragen. Ein Zusatzsatz kommt wie überall nur über die
     Plateau-Regel.
   Auch mit 1-kg-Raster gilt die 10-%-Grenze: 1 kg auf 6 kg sind 17 % — dann geht es
   ebenfalls zuerst über Wiederholungen.

5. **Eigenes Design** (Oles Wunsch, 10.12.2026: „pink weiß"): `applyTheme()` setzt
   im Modus `data-theme="hell"` plus `data-neele` am `<html>` und die
   `theme-color`-Meta auf Pink. Der Block `:root[data-neele]` in `style.css` legt
   die Palette über das helle Design; die Markenrolle `--blue*` trägt dort Pink,
   deshalb brauchen Knöpfe, Chips, Charts und Tab-Leiste keine eigenen Regeln.
   Eigene Regeln gibt es nur für den Streifen hinter der iOS-Statusleiste (weißer
   Systemtext auf hellem Fond wäre unsichtbar), für angehobene Deckkraft an sechs
   Stellen und für pinke Schalter. Die Design-Auswahl in Daten ruht im Modus,
   `S.settings.theme` bleibt unverändert gespeichert. Oles helles und dunkles
   Design sind nicht berührt. Palette, Kontrastwerte und Begründungen stehen in
   `DESIGN.md` („Neele-Design"); `test-neele.js` rechnet die Kontraste direkt aus
   den Werten in `style.css` nach.

Alles andere ist identisch. `test-neele.js` deckt alle fünf Punkte ab, einschließlich
„Daten bleiben erhalten" und „Modus aus = Verhalten wie vorher".

## 9d. Athletik-Übungen (ab v47)

Anlass war ein Knie-Athletikplan mit Sprüngen, Schlitten, Halteübungen und
Stufen-Leitern. Kraftlog rechnet überall in Gewicht × Wiederholungen; diese Übungen
passen in das Raster nur über das Wdh.-Feld (Sekunden, Meter, Sprünge), und der Coach
darf dort nicht mitrechnen. Zwölf neue Katalog-Einträge, drei Kennzeichen:

| Kennzeichen | Bedeutung | Wirkung |
|---|---|---|
| `hint` (gab es schon) | Im Wdh.-Feld steht keine klassische Wiederholung, oder die Übung wird über Stufen gesteigert | `progressionFor` liefert „Manuell steigern", auch im Reha-Modus; keine Tonnage (`zaehltTonnage`); keine Sehnenzeit |
| `ohneVolumen` (neu) | Sprünge und Vorbereitung: Qualität statt Ermüdung | 0 Sätze in `wochenplanTage` (damit raus aus Volumen, Coach-Check, Zusammensetzung) und in `weeklyStats` |
| `iso` (neu) | Halteübung, Sekunden im Wdh.-Feld | `Coach.rehaTut(ws, ex)` zählt die Sekunden 1:1 statt Wdh. × 6 s |

| Übung | `hint` | `ohneVolumen` | `iso` |
|---|---|---|---|
| Pogos, Box Jump, Lateral Bound & Stick | Sprünge | ja | |
| Knee-to-Wall, Mini-Band Walks, Tibialis Raises, Rad locker | Vorbereitung | ja | |
| Schlitten rückwärts ziehen | Meter | | |
| Beinstrecker (Isometrie) | Sekunden | | ja |
| Nordic Hamstring Curl, Copenhagen Plank, einbeiniges RDL | Stufen | | |

Entscheidungen, die nicht selbstverständlich sind:

- **Einbeiniges RDL trägt einen `hint`**, obwohl es eine normale Gewichtsübung ist. Im
  Reha-Modus bekäme es sonst das Wiederholungsziel der Reha-Stufe (10–15), das für die
  Kniesehne gedacht ist. Der Vorschlag widerspräche dem Plan (8 pro Seite, Steigerung
  über Stufen). Der Preis: Seine Tonnage zählt nicht mit.
- **Schlitten und Isometrie zählen als Arbeitssätze**, Sprünge nicht. Der Schlitten ist
  echte Quadrizeps-Arbeit bis RPE 8; bei Sprüngen ist Ermüdung ausdrücklich nicht das Ziel.
- **Tonnage ohne `hint`-Übungen** (`workoutVolume`, `weeklyStats`, Abschluss-Sheet):
  80 kg Schlitten × 20 m wären 1,6 t, die es nicht gibt. Das betrifft auch Plank und
  Farmer's Walk, die vorher mitgezählt wurden.
- **Schmerz-Abfrage nur nach einem Arbeitssatz** (`checkSet`): Eine Übung, die nur aus
  Aufwärmsätzen besteht (lockeres Rad), hat keinen offenen Arbeitssatz. Die alte
  Bedingung war dort sofort wahr und fragte nach dem Einrollen nach dem Knie.
- **Karte entrümpelt:** Der Coach-Chip heißt bei `hint`-Übungen nur noch „Manuell
  steigern" (der Hinweis steht direkt darüber), und „such dir ein Gewicht" entfällt.
- **Keine Supersätze.** Der Plan führt die Partner hintereinander; die zweite Übung
  bekommt ein kurzes Pausenziel, weil sie in der Pause der ersten läuft.
- **Stufen sind Text**, keine Logik: Sie stehen als Übungs-Notiz auf der Karte und
  werden von Hand hochgestellt. Die Schmerzampel und der Morgen-Check kommen
  unverändert aus dem Reha-Modus (Abschnitt 9b).

`test-athletik.js` deckt Katalog, Coach-Ausnahme, Volumen, Tonnage, Sehnenzeit und den
Plan-Import ab.

## 10. Wochenplan

`S.wochenplan` ordnet Wochentagen (Mo–So) Plan-IDs zu (Tap-Auswahl, leer = Ruhetag).
`wochenplanTage()` ist die gemeinsame Quelle für Zählung, Coach-Check und die
Zusammensetzungs-Ansicht. Die Startseite zeigt den heutigen Plan; die Zahl der
Check-Punkte erscheint als Badge.

**Zonen (ab v45).** `Coach.VOLUMEN[mg] = { min, ziel, max, hinweis }` in **direkten**
Wochensätzen: unter `min` Mindestdosis verfehlt, bis `ziel` effizient, bis `max`
solide, darüber teuer (`Coach.volumenStufe`). Die Obergrenzen sind die bisherigen;
neu sind `min` (4, Beine 6) und `ziel`.

**Coach-Check (`Coach.wochenCheck(tage, opts)`, ab v45).** Reine Funktion, liest den
Plan und gibt Karten zurück; **Pläne ändert sie nie**. Vier Arten von Punkten:

- `viel`: Gruppe über `max` → nennt Übung, Tag und „von n auf m Sätze". Reihenfolge
  beim Streichen: Isolations- vor Verbundübungen, vollste Einheit zuerst, meiste Sätze
  zuerst, nie unter zwei Sätze (`CHECK_SATZ_MIN`).
- `einheit`: mehr als 11 Sätze einer Gruppe an einem Tag (Beine 16, Rücken 12) →
  Hinweis zum Verteilen.
- `wenig`: unter `min` → Tag, an dem die Gruppe schon trainiert wird, sonst der Tag
  mit den wenigsten Sätzen.
- `kraft`: Übung mit laufendem Block steht nur an einem Tag → „von n auf 3 Sätze" und
  ein zweiter kurzer Tag mit 2 bis 3 schweren Sätzen.

`opts.geschuetzt` (Muskelgruppen im Reha-Modus) bekommen keine Vorschläge,
`opts.kraft` (Block-Übungen) sind nie Streichkandidat.

**Mitarbeit als Anzeige.** In der Zeile je Muskelgruppe (`volZeile`) ist die kräftige
Füllung die direkte Satzzahl. Arbeitet die Gruppe bei anderen Übungen mit
(`Coach.mitMuskeln`), zeigt ein heller Aufsatz am Balken (`.vol-fill-mit`) plus die
Zeile „mit Mitarbeit X" den Wert mit halb gezählten indirekten Sätzen. Das
„Zusammensetzungs"-Sheet (`wp-detail`) trennt beides in zwei Listen. **Der Coach
rechnet nur mit der direkten Zahl** — die Anzeige ist zum Selbst-Justieren da.

## 11. Import / Export

- **JSON-Vollexport** (`kraftlog-export-YYYY-MM-DD.json`) mit Download-, Zwischenablage-
  und Textarea-Fallback; Erinnerung nach 7 Tagen ohne Export. Import validiert Schema,
  lehnt neuere Versionen ab und legt **vorher automatisch ein Backup** an
  (`kraftlog-backup`); „Backup wiederherstellen" tauscht Stand und Backup (= Undo).
  `backupAnlegen()` meldet `false`, wenn dafür kein Platz ist: Import und Plan-Import sagen
  das dazu, „Backup wiederherstellen" bricht ab, statt den jetzigen Stand zu verlieren.
- **Pläne-Sharing:** eigenes Dateiformat `typ: 'kraftlog-plaene'` (ausgewählte Pläne +
  referenzierte eigene Übungen); beim Import werden Übungen per Namensgleichheit
  remappt.
  **Ab v47 in zwei Schritten:** Hat der Nutzer schon Pläne, zeigt `planImportSheet()`
  je Plan der Datei eine Auswahl: neu anlegen, einen bestehenden **ersetzen**, an einen
  bestehenden **anhängen** oder überspringen. Voreingestellt ist immer die Wahl, die
  nichts Bestehendes anfasst (bei gleichem Namen: überspringen, wie bis v46).
  `planImportAnwenden(obj, wahl)` ist die reine Datenarbeit dahinter:
  - *Ersetzen* tauscht nur `exercises`. `id`, Name und `createdAt` bleiben, damit
    Wochenplan und Verlauf weiter auf denselben Plan zeigen.
  - *Anhängen* hängt hinten an und überspringt Übungen, die der Plan schon enthält
    (eine Übung steht je Plan nur einmal, der Verlauf sucht je Übung).
  - Vor Ersetzen oder Anhängen wird der ganze Stand als Backup gesichert
    (`kraftlog-backup`, „Backup wiederherstellen" unter Daten).
  - Ein Plan, aus dem gerade trainiert wird, bleibt unverändert.
  - Optionales Feld `notizen: { exId: text }` in der Datei: Übungs-Notizen
    (Ausführung, Tempo, Stufen) für `exerciseSettings[exId].notiz`. Gesetzt wird nur,
    wo noch keine eigene Notiz steht, und nur für Übungen der übernommenen Pläne.
    Der Export schreibt das Feld nicht: Eigene Notizen sind persönlich.
  Ohne eigene Pläne wird wie bisher direkt angelegt.
- **Strong-Import** (CSV der Strong-App, deutsche **und** englische Header, `;`/`,`,
  quote-fähiger Parser): zwei Modi — **Verlauf** (Workouts + Läufe, deterministische
  IDs machen Re-Importe idempotent) und **Pläne** (aus der jeweils neuesten Einheit
  je Workout-Name; Pausenziel = Median der echten Pausen, auf 15 s gerundet).
  Original-Übungsnamen bleiben standardmäßig erhalten (unbekannte werden als eigene
  Übungen angelegt); eine ~168-Einträge-Alias-Map und ein Regex-Rater ordnen
  Muskelgruppe/Equipment zu. „Ruhezeit"-Zeilen werden als Satzpausen übernommen,
  lbs→kg umgerechnet, Läufe erkannt, Radfahren übersprungen.

## 12. Strava-Anbindung

OAuth-Flow: App leitet zu `strava.com/oauth/authorize` (Scope `activity:write,read`),
der Rückkehr-Code wird über den Worker (`POST /token`) getauscht — das **Client-Secret
existiert nur als Worker-Secret**, nie im Browser oder Repo. Access-Token wird gecacht
und < 60 s Restlaufzeit per Refresh-Token erneuert. Nach Trainings-/Laufende (Auto-Post
abschaltbar) oder manuell postet die App über `POST /activities`:
Krafttraining als `sport_type: 'WeightTraining'` mit generierter Beschreibung
(Übungen, Top-Sätze, Volumen, PR-Zahl), Läufe als `'Run'` mit Distanz in Metern.
Gespeicherte `stravaId` verhindert Doppel-Posts.

## 12b. Trainer-App „Coach" auf dem Mac

Opt-in unter Daten → *Strava und Pausen-Push* → „An die Mac-App ‚Coach‘ senden", Standard
**aus** und im Neele-Modus ausgeblendet. Kraftlog schickt über `POST /trainer/workouts` an den
eigenen Worker, die Mac-App holt dort ab. Kraftlog liest nichts zurück, Trainingspläne ändert
die Mac-App nie.

- **Was mitgeht:** beendete Trainings (mit Übungsnamen), der Wochenplan mit den Vorgaben, die
  `coachPlan()` für jeden eingeplanten Plan an dessen **nächstem Termin** machen würde
  (`trainerTermin()`, ein Kraftblock wechselt die Lasten jede Woche), und die Reha-Werte
  aktiver Gruppen (letzte 14 Einheiten). **Nicht** dabei: Körpergewicht, Läufe, Strava-Daten.
- **Wann:** direkt nach „Training beenden", sonst 4 s nach dem letzten Speichern und beim
  Öffnen. Während eines laufenden Trainings nie.
- **Warum Abdrücke statt „gesendet"-Haken:** `settings.trainer.stand` merkt je Training eine
  Prüfsumme des gesendeten Inhalts. Bearbeitete Trainings haben eine neue, gelöschte fehlen,
  liegengebliebene stehen noch nicht drin. So deckt ein einziger Vergleich in
  `trainerPaket()` alle Fälle ab, auch Importe. Übernommen wird erst nach der Bestätigung.
- **`trainerVorgaben()`** setzt für die Rechnung kurz ein gedachtes Training als
  `S.activeWorkout` ein, weil `coachPlan()` Zusatzsätze über die ganze Einheit vergibt.
  Synchron und in `try/finally`, gespeichert wird davon nichts.

## 13. Cloudflare Worker (`worker/`, Name `kraftlog-proxy`)

**Zwei Push-Kanäle (ab v41).** Ein Durable Object kann nur genau **einen** Alarm halten.
Läge die Morgen-Erinnerung im selben Objekt wie der Pausen-Weckruf, würde der nächste
abgehakte Satz sie stillschweigend überschreiben. Deshalb bekommt jeder Kanal ein eigenes
DO (Name = Endpoint, für `morgen` zusätzlich `#morgen`):

| Kanal | Vorlauf max. | TTL | Urgency | Wofür |
|---|---|---|---|---|
| `pause` (Standard) | 1 h | 120 s | high | Satzpause — nach zwei Minuten wertlos, soll dann verfallen |
| `morgen` | 48 h | 3 h | normal | Reha-Morgen-Check — gilt den ganzen Vormittag |

Der Pausen-Kanal behält bewusst den **nackten Endpoint** als DO-Namen: Sonst verlören
bereits geplante Weckrufe beim Deploy ihr Objekt und liefen ins Leere. Der
`tag` der Benachrichtigung hängt ebenfalls am Kanal, damit die beiden Meldungen einander
auf dem Sperrbildschirm nicht ersetzen (`sw.js` übernimmt ihn aus dem Payload).


Ein Worker, drei Aufgaben, deploybar per `npx wrangler deploy` (`keep_vars` lässt die im
Dashboard gesetzten Variablen stehen):

- **Strava-Proxy:** `/token` (OAuth-Tausch + Refresh, hängt die Secrets an),
  `/activities` (Pass-Through mit Bearer-Header). CORS fest auf die App-Origin.
- **Pausen-Push:** Durable Object `PausenTimer` (SQLite-Klasse, Free-Plan-tauglich)
  in Doppelrolle: ein Singleton `vapid-config` erzeugt beim ersten Aufruf automatisch
  das VAPID-Schlüsselpaar (ECDSA P-256 via WebCrypto) und verwahrt es; pro
  Push-Endpoint (= pro Gerät) ein Timer-DO mit `setAlarm()` (Delay geklemmt auf
  5–3600 s). Beim Feuern signiert der Worker ein ES256-JWT (aud = Origin des
  Push-Dienstes, 12 h Gültigkeit) und POSTet **ohne Payload** an den Push-Endpoint
  (`Authorization: vapid t=…, k=…` nach RFC 8292) — payloadlos heißt: keine
  aes128gcm-Verschlüsselung nötig; der Service Worker der App zeigt eine feste
  „Pause vorbei"-Meldung (iOS-Pflicht: jeder Push muss eine sichtbare Notification
  erzeugen). `/push/vapid` gibt nur den Public Key heraus; `/push/planen` und
  `/push/stornieren` verwalten den Alarm. Erneutes Planen überschreibt den Alarm.

- **Trainer-Ablage (`src/trainer.js`):** Durable Object `TrainerSpeicher` (ein Objekt „haupt").
  Alles Abgeholte läuft über Empfangszeiten des Servers (`seit`/`stand`), damit spät
  Gesendetes nie durchrutscht.

  | Route | Wer | Was |
  |---|---|---|
  | `POST /trainer/workouts` | Kraftlog | `{workouts, geloescht, kraftlog?}`, höchstens 100 je Anfrage |
  | `GET /trainer/workouts?seit=` | Mac | nur Neues, dazu `geloescht`, `kraftlog` und `stand` |
  | `PUT /trainer/essen` | Mac | `{tage: {Montag: [Gericht…]}}`. Mit `kochen: true` wird an dem Tag nur gekocht, das lässt sich nicht abhaken |
  | `GET`/`POST /trainer/haken` | Mac | Haken fürs Essen, der jüngere `ts` gewinnt, fünf Wochen |
  | `POST /mcp` | Claude | Connector mit `essen_heute` und `gericht_abhaken` |

  `/mcp` hat ein **eigenes Secret** (`MCP_KEY`, `Authorization: Bearer`): Der Schlüssel liegt
  bei Claude und öffnet nur den Essensplan, keine Trainings und keine Reha-Werte. Umgekehrt
  öffnet `KRAFTLOG_KEY` den Connector nicht. Gesprochen werden die zustandslose Fassung
  2026-07-28 (`server/discover`, Version in `_meta`) und die älteren mit `initialize`.
  `/.well-known/…` antwortet ohne Schlüssel mit 404: Es gibt keine OAuth-Anmeldung.
  `test-trainer.js` prüft App-Pakete, alle Routen und beide Protokollfassungen.

`strava-proxy.js` in der Repo-Wurzel ist die ältere Nur-Strava-Variante zum
Dashboard-Copy-Paste (ohne wrangler/Durable Objects); `worker/` ist die Obermenge.

## 14. Service Worker, Caching, Build

- **sw.js:** `VERSION` (aktuell '49') wird von `build.py --bump` synchron zu den
  `?v=N`-Einbindungen gehalten. Precache von 13 Dateien, Strategie strikt cache-first,
  Navigations-Fallback auf `index.html`; neue Version → neuer Cache-Name → alte Caches
  werden beim Aktivieren gelöscht. Dazu `push`- und `notificationclick`-Handler
  (App fokussieren oder öffnen). Der Precache holt alles mit `cache: 'reload'` am
  HTTP-Cache vorbei und prüft, dass `index.html` schon zur neuen `VERSION` gehört;
  sonst bricht die Installation ab und die alte Version bleibt vollständig nutzbar
  (GitHub Pages liefert bis zu zehn Minuten nach dem Push noch alte Dateien).
- **build.py:** `app` kopiert die 13 App-Dateien ins Mac-Bundle; `artifact` baut die
  Single-File-Variante mit Sanity-Checks (genau 1 CSS + 6 JS inline, kein literales
  `</script>`, keine externen Ressourcen-URLs außer einer Whitelist reiner
  Anleitungs-Links); `--bump` zählt alle `?v=N` hoch und schreibt die SW-Version.

## 15. Verwendete Web-APIs und externe Dienste (Recherche-Stichworte)

**Browser-APIs:** localStorage · Service Worker API + Cache Storage (offline-first PWA)
· Web App Manifest (Add to Home Screen, standalone) · Push API / PushManager (Web Push
auf iOS ≥ 16.4, nur in installierter PWA) · Notifications API ·
Screen Wake Lock API · **Audio Session API** (Safari 17+, `navigator.audioSession.type`:
ambient/transient/playback — der Schlüssel zum „Musik läuft weiter"-Verhalten) ·
Web Audio API · Media Session API · Vibration API · Page Visibility API · Clipboard API
· FileReader/Blob · History API · `env(safe-area-inset-*)` + `viewport-fit=cover` ·
`prefers-color-scheme` · backdrop-filter.

**Server-/Protokollseite:** Cloudflare Workers · Durable Objects + Alarms
(SQLite-backed, seit 2025 im Free Plan) · WebCrypto (ECDSA P-256, ES256-JWT) ·
Web Push Protocol / VAPID (RFC 8292), payloadlose Pushes · APNs Web Push / FCM ·
Strava API v3 (OAuth 2.0, `sport_type` WeightTraining/Run) · GitHub Pages.

**Trainingswissenschaft:** progressive overload · double progression · RPE/RIR
(Helms, Zourdos) · Satzpausen-Forschung (Schoenfeld 2016, Grgic 2017, de Salles &
Simão 2009) · ACSM Position Stand 2009 · Trainingsvolumen (Sätze pro Muskelgruppe
pro Woche) · Deload · Epley-Formel (estimated 1RM).

## 16. Sicherheit und Privatsphäre

- Alle Trainingsdaten bleiben lokal auf dem Gerät; kein Konto, kein Tracking, keine
  Analytics. Netzwerkzugriffe passieren ausschließlich bei explizit aktivierten
  Features (Strava-Post, Push-Planung, Trainer-App) und nur zum eigenen Worker bzw. Strava.
- Trainer-App (Opt-in): Trainings, Vorgaben und Reha-Werte liegen dann auch im eigenen
  Worker, geschützt durch `KRAFTLOG_KEY`. Körpergewicht bleibt auf dem Gerät.
- Strava-Client-Secret nur als Cloudflare-Secret; der VAPID-Privatschlüssel verlässt
  nie die Worker-Umgebung (nach außen gibt `/push/vapid` nur den Public Key heraus);
  Pushes sind payloadlos (keine Trainingsdaten beim Push-Dienst).
- HTML-Ausgaben laufen durch einen Escaper; Import validiert und legt Backups an;
  readOnly-Schutz gegen Version-Downgrades.
