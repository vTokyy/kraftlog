---
name: Kraftlog
description: Krafttraining- und Lauf-Tracker als Vanilla-PWA im Apple-nativen Look, deutsch, offline-first, Hochformat.
colors:
  bg: "#f2f2f7"
  glas: "rgba(255,255,255,0.74)"
  card: "#ffffff"
  card-2: "#ededf2"
  text: "#1d1d1f"
  text-2: "#636368"
  sep: "rgba(60,60,67,0.24)"
  grid: "rgba(60,60,67,0.13)"
  blue: "#0071e3"
  blue-ink: "#005cbf"
  blue-solid: "#0071e3"
  blue-soft: "rgba(0,113,227,0.10)"
  green: "#34c759"
  green-ink: "#1e7a33"
  green-solid: "#1e7a33"
  green-soft: "rgba(52,199,89,0.14)"
  red: "#ff3b30"
  red-ink: "#bd1b12"
  red-soft: "rgba(255,59,48,0.12)"
  orange: "#ff9500"
  orange-ink: "#8f5100"
  orange-soft: "rgba(255,149,0,0.14)"
  gold: "#ffcc00"
  gold-ink: "#4a3800"
  bg-dark: "#000000"
  glas-dark: "rgba(44,44,46,0.72)"
  card-dark: "#1c1c1e"
  card-2-dark: "#2c2c2e"
  text-dark: "#f5f5f7"
  text-2-dark: "#a8a8ad"
  sep-dark: "rgba(84,84,88,0.65)"
  grid-dark: "rgba(120,120,128,0.32)"
  blue-dark: "#0a84ff"
  blue-ink-dark: "#57abff"
  green-dark: "#30d158"
  green-ink-dark: "#30d158"
  red-dark: "#ff453a"
  red-ink-dark: "#ff7b73"
  orange-dark: "#ff9f0a"
  orange-ink-dark: "#ff9f0a"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.8px"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.4px"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.22
    letterSpacing: "-0.45px"
  metric:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.5px"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "-0.2px"
  row:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.15px"
  control:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.1px"
  caption:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: "0px"
  micro:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.1px"
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.5px"
  timer:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.6px"
  dense:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.05px"
rounded:
  xs: "7px"
  sm: "10px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  sheet: "30px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "22px"
  xxl: "32px"
  gutter: "16px"
  tap: "44px"
components:
  button-primary:
    backgroundColor: "{colors.blue}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "12px 16px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "12px 16px"
    height: "48px"
  button-soft:
    backgroundColor: "{colors.blue-soft}"
    textColor: "{colors.blue}"
    rounded: "{rounded.pill}"
    padding: "12px 16px"
    height: "48px"
  button-danger:
    backgroundColor: "{colors.red-soft}"
    textColor: "{colors.red}"
    rounded: "{rounded.pill}"
    padding: "12px 16px"
    height: "48px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.text}"
    rounded: "{rounded.xl}"
    padding: "14px 16px"
  list-item:
    backgroundColor: "{colors.card}"
    textColor: "{colors.text}"
    rounded: "{rounded.xl}"
    padding: "13px 14px"
    height: "56px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "12px 14px"
    height: "48px"
  num-input:
    backgroundColor: "{colors.card-2}"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    padding: "0 1px"
    height: "40px"
  chip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.text-2}"
    rounded: "{rounded.pill}"
    padding: "7px 13px"
    height: "44px"
  chip-active:
    backgroundColor: "{colors.blue}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "7px 13px"
    height: "44px"
  tag:
    backgroundColor: "{colors.card-2}"
    textColor: "{colors.text-2}"
    rounded: "{rounded.xs}"
    padding: "2px 7px"
  badge-pr:
    backgroundColor: "{colors.gold}"
    textColor: "#4a3800"
    rounded: "{rounded.xs}"
    padding: "2px 6px"
  tabbar:
    backgroundColor: "{colors.glas}"
    textColor: "{colors.text-2}"
    rounded: "{rounded.pill}"
    height: "60px"
  sheet-panel:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text}"
    rounded: "{rounded.sheet}"
    padding: "18px 16px"
---

# Design System: Kraftlog

> Beschreibt den Stand ab **v48**. Alle Werte sind aus
> `style.css` und `charts.js` abgelesen, nicht gewünscht.
>
> DESIGN.md ist Dokumentation, kein App-Asset: sie gehört **nicht** in die
> Precache-Liste von `sw.js` und **nicht** in die Kopierliste von `build.py`
> (genau wie `ARCHITEKTUR.md` und `LIESMICH.txt`).

## Overview

**Creative North Star: „Das Klemmbrett aus der Werkstatt-Vitrine"**

Kraftlog ist ein Arbeitsgerät, das während der Belastung bedient wird: verschwitzte
Finger, eine Hand an der Hantel, 90 Sekunden Zeit. Die gesamte Gestaltung folgt daraus.
Sie leiht sich die Sprache von iOS — SF Pro, Systemfarben, Blur-Bars, Safe-Area — nicht
aus Stilverliebtheit, sondern weil das die Sprache ist, die die Hand schon kann. Nichts
muss gelernt werden. Der Daumen weiß, wo der Haken sitzt.

Die Dichte ist bewusst zweistufig. Übersichten (Start, Verlauf, Profil) sind ruhig und
gruppiert — man scrollt sie zwischen den Sätzen. Das aktive Workout ist das genaue
Gegenteil: eine tabellarische Satzzeile mit fünf Spalten auf 375 pt Breite, Zahlen in
tabularen Ziffern, nichts Dekoratives. Dort wird nicht gelesen, dort wird getippt.

Farbe ist streng rationiert. Blau ist die einzige Interaktionsfarbe, Grün heißt
„erledigt", Orange „Achtung", Rot „zerstörend", Gold „Rekord". Es gibt keine
Markenfarbe außerhalb dieser fünf Rollen und keine dekorative Farbfläche. Die einzige
Ausnahme ist die Muskelgruppen-Palette der Übungskacheln — zehn Farben, die als
Sortiermerkmal funktionieren, nicht als Ausdruck.

**Key Characteristics:**
- Apple-nativ als Bedienbarkeitsentscheidung, nicht als Zitat
- Drei Ebenen, eine Lichtquelle: Karte, Glas, Sheet
- Dark/Light vollautomatisch, dreifach steuerbar (System · erzwungen hell · erzwungen dunkel)
- Keine Emojis in der UI — ausschließlich Inline-SVG
- Nur Hochformat, max. 560 px Inhaltsbreite, immer einspaltig
- Deutsch, Komma als Dezimaltrennzeichen, tabulare Ziffern wo Werte sich ändern oder in Spalten stehen
- Offline-first: keine Webfonts, keine externen Bilder, keine Libraries

**Bestätigte Anti-Referenzen:** Fitness-App-Ästhetik mit Farbverlaufs-Hero und
Neon-Ringen. Gamification-Sprache (Streaks, Level, Abzeichen) jenseits der echten PRs.
Hover-abhängige Bedienelemente jeder Art.

## Colors

Apples System-Palette in ihren iOS-Werten, doppelt hinterlegt für Hell und Dunkel.
Kein Wert wird je direkt im Markup gesetzt — alles läuft über CSS-Variablen auf
`:root`, damit der Moduswechsel ohne einen einzigen JS-Eingriff funktioniert.

Jede Rolle hat **drei Zustandsformen**, weil eine Farbe nicht beides kann:

| Form | Wofür | Beispiel Grün |
|---|---|---|
| **Fläche** (`--green`) | Balken, Marken, Chart-Linien, Schalterspur, Tints | `#34c759` |
| **Tinte** (`--green-ink`) | jeder Text und jedes Icon in dieser Rolle | `#1e7a33` |
| **Grund** (`--green-solid`) | Flächen, auf denen weißer Text steht | `#1e7a33` |

Der Grund für die Trennung ist messbar: Apples Systemfarben sind als Füllfarben
kalibriert. `#34c759` als Text auf Weiß erreicht **2,22:1** — die Tinte `#1e7a33`
erreicht **5,40:1**. Optisch ist der Unterschied kaum sichtbar, für die Lesbarkeit
ist er der ganze Unterschied.

### Primary
- **Kraftlog-Blau** (Fläche hell `#0071e3` / dunkel `#0a84ff`, Tinte hell `#005cbf` /
  dunkel `#57abff`): die einzige Interaktionsfarbe. Aktiver Tab, Start-Kreis,
  primärer Button, Links, Fokusring, Timer-Fortschritt, Chart-Linien, aktiver
  Filter-Chip. Dazu, was gerade dran ist: der nächste offene Satz, heute im Wochenplan,
  die laufende Reha-Stufe.

### Secondary
- **Erledigt-Grün** (`#34c759` / `#30d158`, Tinte `#1e7a33` / `#30d158`): Zustand
  „abgeschlossen". Abgehakte Satzzeile, Haken-Button, „Fertig", Pause-vorbei,
  Volumen im Zielbereich, eingeschalteter Schalter.
- **Warn-Orange** (`#ff9500` / `#ff9f0a`, Tinte `#8f5100` / `#ff9f0a`): „stimmt so
  nicht ganz, ist aber nicht kaputt". Aufwärmsatz, Progression „halten",
  Übungs-Hinweis, Warnbanner, 7-Tage-Trendlinie, zu wenig Volumen.

### Tertiary
- **Zerstörend-Rot** (`#ff3b30` / `#ff453a`, Tinte `#bd1b12` / `#ff7b73`): nur
  Löschen und Übertrainings-Warnung. Nie als Akzent.
- **Rekord-Gold** (`#ffcc00` in beiden Modi, Tinte `#4a3800`): persönliche
  Bestleistungen — PR-Badge, PR-Toast, PR-Punkt im Chart.

### Neutral
- **Seitenfond** (`#f2f2f7` / `#000000`) · **Kartenfläche** (`#ffffff` / `#1c1c1e`) ·
  **Steuerfläche** (`#ededf2` / `#2c2c2e`) für vertiefte Elemente. Das sind Apples
  Stufen für gruppierte Listen. Im Sheet rücken im Dunkeln alle drei eine Stufe auf:
  Höhe ist dort Helligkeit, nicht Schatten.
- **Trog** (`--trog`, durchscheinendes Grau, im Neele-Design Pink): Grund der
  Segment-Umschalter. Durchscheinend, damit er auf Karte und Seitenfond gleich wirkt.
- **Glas** (`--glas`, `rgba(255,255,255,0.74)` / `rgba(44,44,46,0.72)`): nur hinter
  `backdrop-filter: blur(26px) saturate(1.8)` und immer mit `--glas-kante`.
- **Primärtext** (`#1d1d1f` / `#f5f5f7`) · **Sekundärtext** (`#636368` / `#a8a8ad`).
- **Trennlinie** (`rgba(60,60,67,0.24)` / `rgba(84,84,88,0.65)`) für Haarlinien;
  **Gitterlinie** (`rgba(60,60,67,0.13)` / `rgba(120,120,128,0.32)`), eine Stufe
  zurückgenommener, nur für Chart-Gitter.

### Muskelgruppen-Palette (dokumentierte Ausnahme)
Zehn feste Hex-Werte in `icons.js`, **nicht** über CSS-Variablen: Brust `#ff5a5f`,
Rücken `#3a86ff`, Schultern `#ff9f0a`, Bizeps `#a06bff`, Trizeps `#12b5b0`,
Beine `#34c759`, Gesäß `#ff5fa2`, Bauch/Core `#d4a017`, Waden `#b5773a`,
Unterarme `#6366f1`. Sie erscheinen ausschließlich als Übungskachel: die Farbe voll
als Kontur des Piktogramms, dieselbe Farbe auf 16 % Deckung als Kachelhintergrund.
Der 16-%-Trick ist der Grund, warum sie in beiden Modi tragen.

### Neele-Design (ab v46)
Ein drittes Farbkleid, das nur im Neele-Modus gilt: hell, Pink und Weiß. `applyTheme()`
setzt dafür `data-theme="hell"` (schließt alle Dunkel-Regeln aus) und zusätzlich
`data-neele`; der Block `:root[data-neele]` in `style.css` überschreibt die Werte.
Die Markenrolle heißt weiter `--blue*`, trägt hier aber Pink — die Ein-Stimmen-Regel
gilt unverändert, nur die Stimme ist eine andere.

| Rolle | Wert | Kontrast |
|---|---|---|
| `--bg` Fond | `#fdf2f7` | |
| `--card` Karte | `#ffffff` | |
| `--card-2` Karte in der Karte, Felder | `#fae3ed` | |
| `--text` | `#2b1a23` | 14,9:1 auf Fond |
| `--text-2` | `#6e5663` | 6,1 / 6,6 / 5,4:1 auf Fond / Karte / Karte-2 |
| `--blue` Füllung (Balken, Linien, Schalter) | `#e83e8c` | 3,5 / 3,8 / 3,1:1 als Grafik |
| `--blue-ink` Pink als Text | `#b4145f` | 6,0 / 6,6 / 5,4:1, auf der weichen Pinkfläche >= 4,7:1 |
| `--blue-solid` Fläche unter weißem Text | `#c8186a` | Weiß darauf 5,5:1 |
| `--green-ink`, `--red-ink` | `#186a2b`, `#b3180f` | je eine Stufe dunkler als im hellen Design, weil Karte-2 hier dunkler ist |

Drei Dinge sind eigene Regeln statt reiner Variablen:
- **Statusleisten-Streifen.** In der installierten iPhone-App schreibt iOS Uhrzeit und
  Akku immer weiß (`black-translucent`). Auf hellem Fond wären sie unsichtbar, deshalb
  liegt hinter der Statusleiste ein fester Streifen in `--blue-solid` (`#app::before`,
  Höhe `--safe-top`).
- **Deckkraft.** Wo das Grunddesign Text über `opacity` zurücknimmt (Planzeile im Chip,
  Stepper in erledigten Zeilen, Dauer im Pausenknopf, Platzhalter), fiel er auf den
  Pinkflächen unter 4,5:1. Im Neele-Design ist die Deckkraft dort angehoben.
- **Schalter** sind pink statt iOS-grün. Der Erledigt-Haken und „Fertig" bleiben grün:
  Dort ist Grün die Bedeutung, nicht die Dekoration.

Dunkel gibt es das Neele-Design nicht. Die Auswahl „Design" in Daten ruht, solange der
Modus an ist, und gilt danach wieder.

### Named Rules
**Die Ein-Stimmen-Regel.** Blau ist die einzige Farbe, die „hier weiter" sagt: Tipp mich,
oder das ist jetzt dran. Grün, Orange, Rot und Gold sind Zustandsmeldungen und nie
anklickbar — mit der einzigen bewussten Ausnahme des grünen „Fertig"-Buttons. Kennzahlen
sind weder das eine noch das andere und stehen immer in Textfarbe.

**Die Tinten-Regel.** Text nimmt nie die Füllvariante einer Rolle. `--green` gehört
auf eine Fläche, `--green-ink` in einen Satz. Wer das vertauscht, baut 2:1-Kontrast.

**Die Nie-im-Markup-Regel.** Keine Farbe steht als Hex in `charts.js` oder in einem
`style`-Attribut. Läuft alles über `var(--…)`, kostet Dark Mode null Zeilen Code.

**Die Gold-ist-selten-Regel.** Gold erscheint nur, wenn tatsächlich ein Rekord fiel —
und im Chart nur, solange Rekorde höchstens ein Drittel der Punkte ausmachen. Ein
Gold auf jedem Punkt ist kein Rekord mehr, sondern Rauschen.

## Typography

**System-Font durchgängig:** `-apple-system, BlinkMacSystemFont, "SF Pro Text",
"Helvetica Neue", sans-serif`. Kein Webfont, keine Display-Schrift, keine zweite
Familie. Auf dem iPhone ist das SF Pro — die App liest sich als Teil des Geräts.

**Character:** Neutral bis zur Unsichtbarkeit. Die Persönlichkeit kommt aus Gewicht,
Laufweite und Durchschuss, nicht aus der Formensprache.

### Hierarchy
Drei Gewichte: 400 · 600 · 700. Versalien gibt es nicht mehr.

- **Display** (700, 34 px, `-0.8px`, 1.1): Seitentitel der fünf Tabs, wie Apples großer Titel.
- **Hero** (700, 28 px, `-0.6px`): Name des heutigen Trainings auf der Startseite.
- **Headline** (700, 24 px, `-0.4px`, 1.2): Detailansichten — Übung, Training, Editor.
- **Title** (700, 22 px, `-0.45px`, 1.22): Sheet-Titel.
- **Abschnitt** (700, 20 px, `-0.4px`): Zwischenüberschriften, normale Schreibweise.
- **Metric** (700, 24 px, `-0.5px`, proportional): KPI-Zahlen in Stat-Kacheln.
- **Body** (400, 17 px, `-0.2px`, 1.45): Fließtext, Buttons, Eingabefelder.
- **Row** (600, 16 px, `-0.15px`): Titelzeile in Listeneinträgen.
- **Control** (600, 15 px, `-0.1px`): kleine Buttons, Chips, Links.
- **Caption** (400, 13 px, `0`): Metadaten, Hilfstexte, Unterzeilen.
- **Micro** (600, 12 px): Tags, Chart-Achsen, Spaltenköpfe. **Tab** (600, 11 px).

### Named Rules
**Die Kein-Überschwingen-Regel.** Bewegung kommt zur Ruhe, sie federt nicht —
auch nicht nach einem Wisch: Das Sheet fährt auf derselben Kurve zurück oder hinaus. Der Rekord-Moment feiert über Gold, Konfetti und Abzeichen, nicht
über einen hüpfenden Hinweis.

**Die Laufweiten-Regel.** Tracking ist größenabhängig, nie fix: −0,8 px bei 34 px,
−0,2 px bei 17 px, **0 bis 13 px**. Große Schrift wirkt sonst auseinander-
gefallen, kleine zusammengeklebt.

**Die Tabellenziffern-Regel.** `tabular-nums` überall, wo Ziffern sich **live ändern**
(Timer, Trainingsdauer) oder **in Spalten** stehen (Satzzeilen, Chart-Achsen,
Historie, Meta-Zeilen). Stehende Einzelzahlen — KPI-Kacheln, Chart-Endwert —
nehmen **proportionale** Ziffern: bei 24 px wirkt tabular locker.

**Die 17-px-Regel.** Kein Eingabefeld unter 16 px, Standard ist 17. Safari zoomt
sonst beim Fokus in das Feld hinein — mitten im Satz. Einzige Ausnahme ist das
Zahlenfeld der Satzzeile mit 16 px, weil dort fünf Spalten um Platz kämpfen.

## Layout

Eine einzige Spalte, immer. `#app` ist auf **560 px** gedeckelt und zentriert. Es gibt
weder Grid-System noch Container-Hierarchie: `#view` ist der einzige Renderziel-
Container, die Views schreiben HTML-Strings hinein.

**Spacing-Leiter:** 4 · 8 · 12 · 16 · 22 · 32 px als Tokens (`--sp-1` … `--sp-6`),
plus `--tap: 44px` als Mindestgröße jedes Bedienelements. Für Abstände im erzeugten
HTML gibt es fünf Hilfsklassen (`.mt-s` … `.mb-m`); Ausnahmen bekommen eine benannte
Komponentenklasse statt eines Inline-Styles.

**Ränder.** `#view` hat 16 px seitlich. Unten sind zwei Leistenhöhen (`--leiste-h`),
der Abstand der Tab-Leiste (`--leiste-unten`) und 40 px reserviert: Tab-Leiste plus
Pausen-Leiste verdecken so nie den letzten Satz. `#app::after` blendet den Inhalt
unter den Leisten in den Fond aus.

**Eine Kante.** Überschriften, Karten, Hinweise und der erste Filter-Chip beginnen alle bei
16 px, der Text in Karten 16 px weiter innen. Knöpfe ohne Fläche („+ Satz") rücken um ihren
Innenabstand nach links, damit das Zeichen auf der Textkante sitzt und nicht der Rand.

**Breakpoints.** Vier, alle funktional: ab `480px` bekommt die Satzzeile breitere
Spalten, ab `561px` wächst der obere Seitenrand auf 28 px. Bis `389px` werden die
Stepper schmaler. Bis `359px` gilt **„die Zahl geht vor"**: Stepper und Kacheln im
Plan-Editor entfallen, lange Übungsnamen trennen sich. 320 px ist kein altes Gerät,
sondern der iOS-Anzeigezoom „Größerer Text" auf jedem normalen iPhone.

**Meta-Zeilen** (`.meta-row`) trennen mit einem Mittelpunkt. Er steht vor jedem Eintrag;
am Zeilenanfang schneidet ihn der Rand weg, so steht nach einem Umbruch keiner allein.

**Umbrüche.** Zahl und Einheit bleiben zusammen (`\u00a0`): `zaehl()` für „3 Sätze" samt
Einzahl, `escMass()` für Coach-Sätze, `escFest()` für kurze Vorgaben in schmalen Feldern.
Umbrechen darf eine Zeile nur zwischen zwei Aussagen.

**Feste Ebenen.** Tab-Bar `40` · Pausen-Leiste `39` · Workout-Kopf `30` ·
Rücksprung `45` · Sheet `60` · Chart-Tooltip `70` · Konfetti `75` · Toast `80` ·
Querformat-Sperre `200`.

**Querformat.** Ab `(orientation: landscape) and (max-height: 520px)` legt sich eine
vollflächige Hinweisebene über die App.

## Elevation & Depth

**Drei Ebenen, eine Lichtquelle von oben.** Mehr gibt es nicht.

| Ebene | Was | Hell | Dunkel |
|---|---|---|---|
| **1 Karte** | Karten, Listen, Chips, sekundäre Knöpfe | `--shadow-1`: 1 px Kontakt plus weicher, nach innen gezogener Schlagschatten | `--licht`: 0,5 px Lichtkante oben, kein Schatten |
| **2 Glas** | Tab-Leiste, Pausen-Leiste, Rücksprung, Meldung | `--glas` + Blur, `--glas-kante`, `--shadow-2`; Knöpfe darauf `--glas-2` | gleich, dunkleres Material |
| **3 Sheet** | Bottom-Sheet, Chart-Tooltip | `--shadow-lg` | Flächen eine Stufe heller |

### Named Rules
**Die Kaum-merklich-Regel.** Den Schatten der Ebene 1 soll man nicht sehen, sondern
nur vermissen, wenn er fehlt. Wer ihn beim Hinsehen bemerkt, hat ihn zu stark gemacht.

**Die Nichts-in-der-Karte-Regel.** Was in einer Karte liegt, trägt keinen eigenen
Schatten. Es trennt sich über Tonwert (`--card-2`) oder Haarlinie. Keine Karte in der Karte.

**Die Verlaufs-Regel.** Gefüllte Knöpfe laufen um rund 10 % ins Dunklere, nie ins
Hellere: Weißer Text bleibt so an jeder Stelle über 4,5:1.

**Die Kein-Rahmen-Regel.** Kontur ist Haarlinie oder gar nichts.

## Shapes

Weiche, konzentrische Ecken. Radien-Leiter von innen nach außen: 7 px (Tag, PR-Badge) ·
10 px (Zahlenfeld) · 12 px (Kachel, Satzzeile) · 16 px (Eingabefeld, Hinweis) · **20 px als
Systemradius** für Karten und Listengruppen · 30 px Oberkanten des Sheets · Kapsel für
Knöpfe, Chips, Leisten, Schalter, Meldung.

Kreise sind runde Symbolknöpfe (`.rund-btn`, `.icon-btn`, `.timer-rund`), der Satz-Haken
und der Start-Knopf in der Tab-Leiste (48 px).

## Haptik und Gesten

Ein Tick heißt immer dasselbe: **„Das hat etwas bewirkt."** Er kommt bei Haken, Werten,
Auswahlen, Schaltern und beim Abschließen — nie beim Blättern, Öffnen oder Abbrechen
(`TICK_AKTIONEN` in `app.js`). Abschaltbar unter Daten → Darstellung und Signale → Haptik.

- **iPhone:** Safari kennt kein `navigator.vibrate`. Der einzige Weg ist der native
  Schalter `<input type="checkbox" switch>`, der beim Umlegen durch einen echten Finger
  tickt. `Signal.tickFlaeche()` legt so einen unsichtbar in jeden Knopf, der ticken soll.
  Grenzen: eine Stärke, ein Tick je Tipp. Pausenende, Halten und Scrollen bleiben still,
  und in den iOS-Einstellungen muss „Systemhaptik" an sein.
- **Android:** `navigator.vibrate(8)`, auch beim Halten.

| Geste | Wirkung |
|---|---|
| ± halten | zählt nach 0,42 s weiter und wird schneller |
| Sheet nach unten ziehen | hängt am Finger, schließt nach Weg oder Schwung |
| vom linken Rand wischen | drückt den Zurück-Knopf der Ansicht — kein zweiter Rückweg |
| über ein Diagramm fahren | der nächste Punkt meldet sich |
| aktiven Tab nochmal tippen | nach oben |

**Die Entwurfs-Regel.** Wer einen Editor mit Änderungen verlässt, egal auf welchem Weg,
wird gefragt. Ohne Änderung nie. Ein Sheet mit ungespeichertem Feld warnt beim Wegwischen
einmal, das zweite Mal schließt es.

**Die Doppeltipp-Regel.** Ein zweiter Tipp auf dieselbe Stelle, kurz nachdem dort ein neues
Bild erschienen ist, galt dem alten Bild und zählt nicht.

**Die Daumen-Regel.** Ein Knopf, den man mehrmals hintereinander tippt, bleibt liegen. Kommt
durch „+ Satz" eine Zeile dazu oder wandert eine Übung im Plan nach oben, rollt die Ansicht
mit, statt den Knopf unter dem Daumen wegzuschieben.

**Die Rückweg-Regel.** Vorwärts kommt die Seite von rechts, zurück von links, und die
Liste steht wieder da, wo man sie verlassen hat.

## Components

### Buttons
- **Shape:** Kapsel, `min-height: 50px`. Kleine Variante: `min-height: 44px`
  (schmaler, nie flacher).
- **Sekundär (Standard):** Kartenfläche auf Ebene 1.
- **Primary:** `--blue-solid`, weißer Text. **Green:** `--green-solid`, weißer Text,
  nur fürs Beenden des Trainings („Fertig", „Speichern und beenden").
  **Soft:** `blue-soft` + `blue-ink`. **Danger:** `red-soft` + `red-ink` — nie gefüllt rot.
- **Ausgegraut** (`disabled`, 40 %), solange nichts da ist, worauf der Knopf wirken könnte
  (Mehrfachauswahl ohne Auswahl). Ein Knopf, der nur eine Fehlermeldung auslöst, ist keiner.
- **Zustand:** `:active` → Verkleinern um 2 bis 6 % je nach Größe über 120 ms. Kein Hover.
  `:focus-visible` → 2 px `--blue-ink` mit 2 px Offset.
- **Welcher Knopf ist blau?** Der, den man meistens will — und nie einer, der etwas
  wegnimmt. Beispiel: Nach einem verkürzten Training ist „Plan so lassen" betont,
  weil „übernehmen" die ausgelassenen Übungen aus dem Plan streichen würde.

### Menüs
Aktionslisten im Sheet (`menueHtml`) sind gruppierte Listen mit Symbol: erst das Häufige,
dann das Strukturelle, zuletzt allein und rot das Löschen. Keine Stapel aus Knöpfen.

### Gruppierte Listen (Signature)
Aufeinanderfolgende `.li-item`, `.setting-row` oder `.vol-row` bilden automatisch
eine Gruppe: außen 20 px gerundet, innen durch Haarlinien getrennt, die auf die
Textkante eingerückt sind (14 px, bzw. 64 px wenn die Zeile eine Übungskachel trägt).
Das läuft rein über CSS (`:not(.x) + .x` und `.x:has(+ :not(.x))`) — das erzeugte
HTML weiß nichts davon.

### Chips
Pillenform, 15 px / 600, 44 px hoch, Kartenfläche, Sekundärtext; aktiv blau gefüllt.
Die Reihe scrollt horizontal mit einer **Maskenabblendung** am rechten Rand
(`mask-image`, kein Farbwert) — abgeschnittene Wörter sind kein Hinweis auf mehr Inhalt.

### Segment-Umschalter
Für zwei bis vier Möglichkeiten, die man sehen soll, statt sie hinter einem Menü zu suchen
(`.seg`, `.wu-wahl`): Kapsel in `--trog`, das Gewählte als Kapsel in Kartenfarbe, im Dunkeln
`--seg-an`.

### Kennzahl-Kacheln
Zahl, Bezeichnung, wenn vorhanden eine Vergleichszeile. Der Inhalt beginnt oben, damit die
Zahlen einer Reihe auf einer Höhe stehen, auch wenn nur eine Kachel einen Vergleich hat.

### Satzzeile (Signature)
Fünfspaltiges Grid `28px 1.2fr 1fr 36px 44px`, 5 px Rinne: Satznummer (`W` für
Aufwärmsatz) · kg mit Stepper (breiter, wegen „177,5") · Wdh. mit Stepper · RPE · Haken. Alle Flächen sind
44 pt hoch; die schmalen Stepper holen ihre Trefferfläche über **Hit-Slop**
(`::after { inset: 0 -6px }`) — sichtbar schmal, fühlbar breit.
− Wert + bilden **eine** Kapsel, die Zahl ist das Erste, was man sieht.
Der nächste offene Satz liegt auf `blue-soft`, sein Haken-Ring ist blau, seine Felder
nehmen `--feld-next`: hell Kartenweiß, im Dunkeln eine Stufe heller.
Beim Auswählen mehrerer Sätze verschwindet, was gerade nicht geht (Stepper, Haken, leere RPE).
Abgehakt färbt die Zeile `green-soft`, setzt die Zahlen auf `green-ink`, macht die
Steuerflächen transparent und den Haken auf `--green-solid`.

### Pausen-Leiste (Signature)
Glas-Kapsel über der Tab-Leiste, zwei Zustände am selben Ort:
**laufend** — der Fortschritt füllt die ganze Kapsel von links (`translateX`, weiche Kante),
Restzeit 24 px tabular, darunter das Ziel, dann „−10", „+30", × und „Los!";
**ruhend** — „Pause starten" mit der vorgesehenen Dauer.
Beim Ein- und Ausblenden taucht sie hinter die Tab-Leiste.

### Volumen-Balken (Signature)
Ist-Sätze gegen einen Zielbereich statt gegen einen Zielwert: 10-px-Spur, darin die
grün hinterlegte Zielzone als absolut positioniertes Fenster, darüber der Füllbalken
in Grün / Orange / Rot. Skala `max × 1,35`, damit Überschreitung sichtbar bleibt.

### Charts
Siehe `charts.js`. Linie 2 px, Fläche als Verlauf von 22 % auf 0 % (nie satt, weil
die Y-Achse gekappt sein darf), Gitter hairline in `--grid`, Balken ≤ 24 px mit
4 px Kappe und eckiger Grundlinie, 2 px Luft zwischen Nachbarn.
Marken nur, wo sie etwas sagen: letzter Wert, Bestwert (nur wo „hoch" auch „besser"
heißt), Rekorde. Trefferflächen ≥ 26 px über die volle Charthöhe.
Der letzte Wert steht immer als Zahl an der Linie — ein Tooltip ist nie der einzige
Weg zu einem Wert. `wertPlatz()` sucht dafür die nächste Stelle, durch die keine Linie läuft.
Was man zählt (Sätze, Wiederholungen, Trainings), hat nur ganze Achsenschritte (`ganz`); eine
feste Skala bleibt sichtbar, auch wenn alle Werte tief liegen (`skala`, Schmerz 0 bis 5).

### Bottom-Sheet
Volle Breite bis 560 px, 30 px Radius oben, Griff (dieselbe Form wie bei Apple: kurzer,
runder Strich), Seitenfond, `--shadow-lg`, max. 88 vh.
Fährt in 320 ms `--ease-drawer` ein und auf demselben Weg hinaus, lässt sich in jedem
Moment greifen und wegziehen. Wechselt nur der Inhalt, blendet nur der Inhalt, und die
Oberkante gleitet auf die neue Höhe. Mit Suchfeld bleibt das Sheet immer gleich hoch, sonst
wandert das Feld beim Tippen mit der Zahl der Treffer.

### Schmerz-Skala
Sechs Spalten, zwei Reihen: 0 bis 5 oben (erlaubt), 6 bis 10 unten (zu hoch). Die Grenze
zwischen den Reihen ist die Aussage. Weiche Flächen in der Farbe der Ampel, voll gefüllt nur
der gewählte Wert. Tasten 48 px hoch, weil man sie zwischen zwei Sätzen mit schwitzigen
Fingern trifft.

### Systemeigene Felder
Datum, Uhrzeit, Auswahl und Tastatur kommen von iOS und folgen dem Design der App über
`color-scheme`, nicht dem des Systems. Die Ausrichtung bestimmt die App: links im Formular,
mittig in Einstellungszeilen (iOS würde Datum und Uhrzeit sonst immer mitteln). Der
Datei-Knopf ist über `::file-selector-button` eine kleine Soft-Kapsel.

### Daten-Seite
Oben, was man täglich braucht (Gewicht), darunter fünf Zeilen zu eigenen Unterseiten.
Erklärungen stehen als ein Satz da, der Rest klappt auf (`infoHtml`), Studien liegen
unter „Quellen" (`quellenHtml`).

## Sprache

Kurz, in ganzen Sätzen, per Du. Was der Knopf sagt, passiert auch.

- **Ein Wort je Sache:** Training (die Einheit), Plan (die Vorlage), Übung, Satz, Pause,
  Gerät, Handy. Nicht Workout, Vorlage, Equipment oder Telefon.
- **Titel und Meldungen** trennen mit Doppelpunkt oder Punkt („Morgen-Check: Beine"). Im
  Fließtext steht der deutsche Gedankenstrich „ – ", nie der lange „—".
- **Auslassungspunkte** nur am Satzende oder als „… oder Text einfügen", nicht an Knöpfen.
- **Ein Fehler sagt, was fehlt,** und setzt den Cursor ins betreffende Feld (`fehlt()`).

## Do's and Don'ts

### Do:
- **Do** für Text die `-ink`-Variante einer Farbrolle nehmen, für Flächen die Basis.
- **Do** jede Farbe über `var(--…)` beziehen — auch in `charts.js`.
- **Do** `tabular-nums` setzen, wo Ziffern sich live ändern oder in Spalten stehen —
  und **weglassen** bei stehenden Einzelzahlen ab 20 px.
- **Do** jedes Bedienelement auf `--tap` (44 px) bringen; wo die Breite nicht reicht,
  Hit-Slop per `::after` ergänzen statt die Regel zu ignorieren.
- **Do** `env(safe-area-inset-*)` überall einrechnen, wo etwas am Rand klebt.
- **Do** Icons als Inline-SVG mit `fill:none; stroke:currentColor; stroke-width:1.8;
  stroke-linecap:round` zeichnen.
- **Do** jede Bewegung mit einem `prefers-reduced-motion`-Pfad ausliefern, der den
  Zustandswechsel erhält und nur den Weg dorthin streicht.
- **Do** Leerzustände benennen: was fehlt, warum, und der nächste Schritt.

### Don't:
- **Don't** eine vierte Ebene erfinden oder einer Karte in der Karte einen Schatten geben.
- **Don't** neue Aktionen ticken lassen, die nur öffnen, blättern oder abbrechen.
- **Don't** Emojis in die Oberfläche schreiben — auch nicht im Leerzustand.
- **Don't** eine Webfont, eine zweite Schriftfamilie oder eine Icon-Library einführen.
- **Don't** Affordanzen an `:hover` hängen. Auf dem iPhone existiert kein Hover.
- **Don't** `width`, `height`, `padding` oder `margin` animieren — `transform` und
  `opacity` genügen. Einzige Ausnahme ist die Höhe des Sheets beim Wechsel des Inhalts:
  Sie bewegt eine einzelne Fläche ohne Nachbarn.
- **Don't** eine Marke auf jeden Datenpunkt setzen. Punkte sind Aussagen, keine Deko.
- **Don't** eine Meta-Zeile in `nowrap` mit `ellipsis` bauen: die interessanteste
  Zahl steht immer hinten und fällt als erste weg. Umbrechen lassen.
- **Don't** Querformat-Layouts entwerfen. Die App sperrt es bewusst.
