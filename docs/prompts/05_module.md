# 05 – Module: Liste, erfassen, bearbeiten, löschen + Seed-Skript (AP 5)

**Datum:** 2026-12-01 · **Phase:** Prototype · **Issue:** #19, #20, #38 (US-04, US-05; D26, D30)

## Ziel
Zweite CRUD-Entität nach dem Login: Module anlegen, in einer Übersicht sehen, bearbeiten und löschen – mit sichtbarem Feedback (Toast aus AP 4) und Daten pro User. Dazu ein Seed-Skript, damit ab jetzt Testdaten zum Entwickeln da sind (Abgaben in AP 6 dazu).

## Kontext (relevante Dateien)
Requirements US-04/US-05 (AK), US-03 (fremde ID → 404); Plan Abschnitte 3 (Routen `/module`, `/module/neu`, `/module/[id]`, `/module/[id]/bearbeiten`), 4 (`ModulKarte.svelte`, `ModulFormular.svelte`, `Badge.svelte`, `LeerZustand.svelte`), 6 (Collection `modules`), 7 (AP 5); Mockup **M07** (Modulkarten, Kopf «HS26 · 5 Module · 21 ECTS», Semester-Auswahl, Button «+ Modul», gestrichelte Karte «+ Modul hinzufügen»), **M09** (Formular: Name*, Kürzel*, Semester*, ECTS*, Dozierende, Farbe als Kreise, Fehlerkasten «Kürzel PT existiert in HS26 bereits»), M14 (Rückfrage vor dem Löschen); D26 (Formulare als eigene Seiten statt Modal), D30 (Modul löschen löscht Abgaben mit, Rückfrage nennt die Anzahl). Vorhanden und wiederzuverwenden: `db.js` (`getModules`, `getModule`, `createModule`, `updateModule`, `deleteModule`, `countDeadlinesOfModule`, alle mit `userId`), `validierung.js` (`pruefeModul`, getestet), `konstanten.js` (`MODUL_FARBEN`), `semester.js` (Sortierung), `Feld.svelte`, `Button.svelte`, `Meldung.svelte`, `Toast`/`setzeFlash` (AP 4), Platzhalterseite `src/routes/(app)/module/+page.svelte`.

## Vorentscheide (Chat, 01.12.)
- **Eigene Seiten statt Modal** (D26): `/module/neu` und `/module/[id]/bearbeiten` zeigen das Formular aus M09 als Karte im Inhaltsbereich; der PDF-Import-Kasten aus M09 kommt erst mit der Erweiterung (nicht bauen, kein Platzhalter).
- **Minimaler Modul-Space jetzt**: `/module/[id]` zeigt Name, Kürzel, Semester, ECTS, Dozierende, Farbe und einen Button «Bearbeiten» plus Hinweis «Abgaben folgen» – damit die Karte wie im Mockup klickbar ist und US-03 («fremde/ungültige ID → 404») ab jetzt im Browser prüfbar ist. Vollausbau (Abgaben des Moduls, Notizen) in AP 8.
- **Kürzel pro Semester eindeutig** (Beispiel-Fehler in M09): Prüfung in der Action gegen die eigenen Module (nicht als DB-Index), Fehler am Feld «Kürzel».
- **Semester-Auswahl in der Übersicht** über `?semester=HS26`; Auswahl «Alle» + alle Semester, in denen der User Module hat; Standard = neuestes Semester (Sortierung aus `semester.js`). Kopfzeile «HS26 · 5 Module · 21 ECTS» aus den gefilterten Modulen. Vorgabe im Formular: aktuelles Semester (HS = August–Januar, FS = Februar–Juli) als reine Funktion mit Tests.
- **Karte in AP 5**: Farbbalken links, Name, «PT · 6 ECTS», Dozierende; die Zeile «2 offen · nächste 22.11.» und der Fortschrittsbalken kommen mit AP 6 (bis dahin «noch keine Abgaben»). Letzte Karte: gestrichelt «+ Modul hinzufügen» (Link zu `/module/neu`). Ohne Module: Leer-Zustand mit kurzem Text und Button (Komponente `LeerZustand.svelte`, später auch M19).
- **Löschen** nur auf der Bearbeiten-Seite, rot abgesetzt (Mockup-Regel 9), **Rückfrage als native `<dialog>`** (Komponente `Rueckfrage.svelte`, in AP 6 für Abgaben wiederverwendet): Text nennt die Anzahl («3 Abgaben werden mit gelöscht», bei 0: «Dieses Modul hat noch keine Abgaben.»), Buttons «Abbrechen» / «Endgültig löschen» (Form Action `loeschen`). Anzahl kommt aus `countDeadlinesOfModule` im `load`.
- **Toasts**: Erfolg «Modul «PT» gespeichert.» / «Modul «PT» gelöscht.» (+ «, 3 Abgaben mitgelöscht» wenn > 0). **Roter Toast mit echtem Fall**: Speichern oder Löschen eines Moduls, das es nicht mehr gibt (z. B. in einem zweiten Tab gelöscht) → Weiterleitung zu `/module` mit Fehler-Toast «Modul nicht gefunden – vielleicht wurde es schon gelöscht.» Das ist der Beleg für die rote Variante aus AP 4.
- **Farbe wählen**: `<input type="radio">` pro Farbe, sichtbar als Kreis, mit Label (Farbname) für Screenreader und sichtbarem Fokusring; Standard Blau.
- **Seed-Skript** `scripts/seed.js`: `node --env-file=.env scripts/seed.js <email> [--reset]` legt für ein bestehendes Konto die fünf Module aus M07 an (Prototyping PT 6 ECTS «B. Kühnis, M. Meisterhans»; Mathematik MA 6; Requirements Engineering RE 3; Datenanalyse DA 3; Englisch EN 3 – alle HS26, je eigene Farbe); überspringt Module, die es (Kürzel + Semester) schon gibt; `--reset` löscht vorher nur Module und Abgaben dieses Users; nutzt `db.js` über denselben Import-Hook wie `scripts/pruefe-db.js`; gibt nie `DB_URI` aus. Abgaben kommen in AP 6 dazu, Demo-Konto in AP 9.

## Auftrag
Branch: `feat/module`. Plan-Modus (Opus), nach Freigabe Umsetzung mit Sonnet:

```
Arbeitspaket 5 aus dem Implementierungsplan (#19, #20, #38; US-04, US-05). Vorentscheide stehen in docs/prompts/05_module.md – halte dich daran.

1. Reine Logik mit Vitest: aktuellesSemester(datum) in semester.js; modulStatistik(module) → { anzahl, ects }; semesterAuswahl(module) → sortierte Liste der Semester; istKuerzelFrei(module, kuerzel, semester, eigeneId) für die Eindeutigkeitsprüfung.
2. /module (+page.server.js load: eigene Module, Filter ?semester, Statistik; +page.svelte nach M07 mit ModulKarte.svelte, Semester-<select> das per GET absendet, Button «+ Modul», gestrichelte Karte, LeerZustand.svelte).
3. /module/neu und /module/[id]/bearbeiten mit gemeinsamer ModulFormular.svelte (Feld.svelte, Radio-Farben, Button). Actions: speichern (pruefeModul + Kürzel-Eindeutigkeit, bei Fehlern fail(400) mit fehler/werte, sonst create/update + setzeFlash + redirect zu /module), loeschen (nur auf der Bearbeiten-Seite, Rueckfrage.svelte als <dialog>, Anzahl aus countDeadlinesOfModule, Toast mit Anzahl).
4. /module/[id] minimal (Daten + Button «Bearbeiten» + «Abgaben folgen»); ungültige oder fremde ID → error(404) → bestehende Fehlerseite mit Sidebar.
5. Nicht gefundenes Modul in speichern/loeschen → setzeFlash('fehler', …) + redirect /module (roter Toast, echter Fall).
6. Sidebar-Eintrag «Module» bleibt; Platzhaltertext entfernen. Titel <title> pro Seite.
7. scripts/seed.js wie in den Vorentscheiden; README-Abschnitt «Testdaten» kurz ergänzen.
8. Jede DB-Funktion wird weiter nur über db.js mit userId aufgerufen; keine neue DB-Logik ausserhalb.
9. Im Browser prüfen (Desktop und 375 px): anlegen, Fehlerfall (leerer Name, ECTS 0, doppeltes Kürzel), bearbeiten (vorausgefüllt), löschen mit Rückfrage, Semester-Filter, Leer-Zustand (frisches Konto), fremde ID → 404, roter Toast über zweiten Tab, Tastatur (Radio-Farben, Dialog, Escape).

Erkläre mir danach in einfachen Worten: den Weg eines Absendens auf /module/neu (Browser → Action → pruefeModul → db.js → Flash → redirect → load), und warum die Validierung im Browser (required, type=number) die Prüfung auf dem Server nicht ersetzt.
```

## Modell und Werkzeuge
- **Plan:** Opus (Plan-Modus) · **Umsetzung:** Sonnet (Modell **und** Modus in der Desktop-App umstellen) · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen** mit Grund hier notieren: (1) Seed mit **erfundenen Platzhalter-Dozierenden** statt «B. Kühnis, M. Meisterhans» (Screenshot-Regel: keine echten Personendaten Dritter; Entscheid von Matteo). (2) **Semester im Formular als Auswahl** (voriges, aktuelles und zwei nächste; beim Bearbeiten zusätzlich das gespeicherte) statt Textfeld. (3) **Löschen nur mit JavaScript**, ohne Link-Fallback (Entscheid von Matteo, als Grenze dokumentiert). (4) **Toast auf dem Desktop unten rechts** statt oben rechts (D36 → D37): Er verdeckte «Semester» und «+ Modul». (5) Die Rückfrage heisst `Rueckfrage.svelte` (im Plan `BestaetigenDialog`), neu `AuswahlFeld.svelte` und `src/lib/module.js`; `scripts/hilfen.js` teilt Hook und `ohneGeheimnisse` mit `pruefe-db.js`. (6) Nach dem Speichern leitet die Action in das Semester des Moduls weiter (`/module?semester=…`), damit das neue Modul sofort sichtbar ist.
- **Commands/Skills:** Plan-Modus (Opus 5.5), Browser-Pane der Desktop-App, `AskUserQuestion` für die drei Rückfragen; Subagent `pr-reviewer` (lief am 01.12., Bericht in `docs/extensions/2026-12-01_pr-reviewer-ap5.md`); `/doku-check` und `/session-end` folgen

## Akzeptanzkriterien (US-04/US-05, präzisiert)
- [x] Pflichtfelder Name, Kürzel, Semester (HS26/FS27), ECTS 1–30; Fehler am Feld, Eingaben bleiben stehen; Kürzel pro Semester eindeutig
- [x] Neues Modul erscheint sofort in der Liste; Kopfzeile zeigt Semester, Anzahl und ECTS-Summe; Semester-Filter funktioniert ohne JavaScript (GET)
- [x] Jedes Modul hat eine Farbe (7 aus `MODUL_FARBEN`), sichtbar auf der Karte und im Space
- [x] Bearbeiten ist vorausgefüllt (inkl. gewählter Farbe); Löschen nur nach Rückfrage mit Anzahl der Abgaben; Abgaben werden mitgelöscht (`deleteModule`)
- [x] Toast nach jeder Action (Erfolg) und roter Toast im Fall «Modul nicht mehr vorhanden»
- [x] Fremde oder ungültige `/module/[id]` → 404 mit Sidebar (US-03 jetzt im Browser belegt)
- [x] Leer-Zustand ohne Module; Karten auf 375 px einspaltig
- [x] `scripts/seed.js` legt die fünf M07-Module an, läuft zweimal ohne Duplikate, `--reset` räumt nur den eigenen User auf
- [x] Tests grün (neue reine Funktionen getestet), Prettier sauber, `pr-reviewer` ohne offene Muss-Punkte
- [x] Screenshots → `docs/04-prototype/screenshots/2026-12-0X_ap5_*`: `module-liste` (Seed-Daten, Desktop), `modul-neu-fehler` (Feldfehler + doppeltes Kürzel), `modul-bearbeiten`, `modul-loeschen-rueckfrage`, `module-leer`, `modul-404-fremde-id`, `toast-fehler` (roter Toast), `module-handy`
- [x] Doku: README 3.4.1 (Modulübersicht, Formular, Rückfrage, Leer-Zustand), 3.4.2 (Routen, Komponenten, Seed, Ablauf eines Absendens), Entscheide (eigene Seiten, Dialog, Kürzel-Regel, minimaler Space) in `docs/decisions.md`, KI-Log, Plan §4/§7, `CLAUDE.md`-Status; Mockup-Review-Tabelle: Zeilen M07/M09 «Ergebnis von Matteo» nachtragen (Abweichungen vom Mockup: Seite statt Modal, kein Import-Kasten)
- [ ] Ich kann den Weg eines Absendens erklären und begründen, warum Server-Validierung nötig bleibt

## Nach der Umsetzung
1. `@agent-pr-reviewer prüfe dieses Arbeitspaket` → Befunde beheben lassen, Originalbericht nach `docs/extensions/`
2. Selbst im Browser testen (Desktop + Handy-Breite), die Verständnisfrage beantworten
3. `/doku-check`, dann `/session-end`
4. Commits auf `feat/module`, Pull Request (Claude Code), Checks grün, «merge #Nr» (Matteo); Test-Konten danach mit `scripts/loesche-test-user.js` löschen

## Ergebnis & eigene Anpassungen
- **Umgesetzt (01.12., Branch `feat/module`):** reine Logik mit 23 neuen Tests (169 insgesamt), fünf neue Komponenten, vier Seiten, Seed-Skript, Doku (D37). Prettier und Build grün.
- **Im Browser geprüft:** alles aus Auftrag Punkt 9 ausser «fremde ID» mit echtem zweitem Konto (stattdessen gelöschte und ungültige ID, derselbe Codepfad; der `userId`-Filter ist in `db.js` getestet). Seed von Matteo zweimal ausgeführt: vier Module neu, keine Duplikate.
- **Beim Test gefunden:** Leerzeichen vor dem Trennpunkt fehlte (behoben); der Toast oben rechts verdeckte «+ Modul» (Entscheid von Matteo: unten rechts).
- **Review `pr-reviewer` (01.12., Opus):** «Bereit für den PR» nach zwei Muss-Punkten, beide erledigt: Bericht abgelegt (`docs/extensions/2026-12-01_pr-reviewer-ap5.md`) und das fremde Modul mit zwei Test-Konten im Browser geprüft (Space und Bearbeiten ergeben 404, ein POST auf `loeschen` ergibt den roten Toast, das Modul von Konto A blieb unversehrt; Screenshot `modul-404-fremde-id`). Sicherheit ohne Befund. Sollte, umgesetzt: Kommentar zu `redirect()` (wirft eine Ausnahme), Farbfehler per `aria-describedby` am Feld, `sichereFarbe()` in `module.js` mit Test statt zwei Kopien, Kommentar am richtigen Ort, Weiterleitung nach dem Löschen ins Semester des Moduls. **Bewusst nicht umgesetzt, in D37 als Grenzen dokumentiert:** Auto-Absenden der Semester-Auswahl (bleibt wie im Rezept), Sammelhinweis nach Serverfehlern, Grossschreibung des Kürzels, Prüfung des Semesters auf dem Server gegen die Auswahlliste. Verständnisfragen des Reviewers: (1) Warum stürzt `modul.kuerzel` nach `nichtGefunden` nie mit «null» ab? (2) Was verhindert `ects=999` oder eine manipulierte Farbe per `curl`? (3) Wo scheitert ein POST auf `loeschen` mit der ID eines fremden Moduls? 171 Tests, Build grün.
- **Offen für Matteo:** Test-Konten `ap4-test@example.com` (falls noch nicht geschehen), `ap5-test@example.com` und `ap5-test2@example.com` in Atlas löschen (Skript `scripts/loesche-test-user.js`; der Hook sperrt den Aufruf für Claude Code). Verständnisfragen: Weg eines Absendens auf `/module/neu` (Browser → Action → `pruefeModul` → `db.js` → Flash → `redirect` → `load`) und warum `required` im Browser die Server-Prüfung nicht ersetzt (README 3.4.2, «Ablauf eines Absendens»).
- **Verständnisfragen beantwortet (16.12., Rezept 09b):** Antworten mit Codestelle in [docs/04-prototype/verstaendnisfragen.md](../04-prototype/verstaendnisfragen.md) (Abschnitt AP 5, Fragen 7–9).
