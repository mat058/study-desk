# 10g – Modul aus PDFs erstellen, Termine ohne Datum, Modulinfos

**Datum:** 2026-12-23 · **Phase:** Prototype (Erweiterung) · **Issue:** #41 (US-17, Folge von US-18–20) · **Vorgänger:** 10f (PR #94, muss gemergt sein) · **Entscheid:** D48 (bei der Umsetzung eintragen)

> Zwei PRs nacheinander: **Teil A «Termin offen»**, dann **Teil B «Modul aus PDFs»**. B baut auf A auf.
> Im Repo-Ordner ausführen, nicht im Worktree (`testdaten/` fehlt dort). ZHAW-PDFs nie committen.

## Anlass (Matteo, Test auf der Preview von PR #94, 23.12.)
Aus dem Semesterprogramm 3DA kam nur die Projektabgabe ins Modul. Prüfung und Präsentation stehen auch im PDF. Die KI hat sie gefunden, aber ohne Datum: In der Vorschau waren sie darum abgewählt und liessen sich ohne Datum nicht speichern. Wünsche von Matteo:
1. Prüfungen und Präsentationen sollen auch im Modul stehen.
2. PDFs schon beim **Erstellen** des Moduls importieren, statt die Angaben einzutippen.
3. Auch die **Modulbeschreibung** importieren.
4. Alle wichtigen Infos werden eingetragen; danach kann man das Modul bearbeiten und eigene Infos ergänzen.

---

## Teil A – «Termin offen» (Branch `feat/termin-offen`)

**Ziel:** Eine Abgabe, Prüfung oder Präsentation darf ohne Datum gespeichert werden, solange das bewusst geschieht.

**Vorentscheide**
- Speicherform: `datum: ''` und `zeit: ''`. Kein neues Feld, keine Migration.
- `pruefeAbgabe`: leeres Datum nur mit `terminOffen === 'on'` erlaubt, sonst weiterhin «Bitte ein Datum eingeben.». Bei offenem Termin wird auch die Zeit geleert; die Uhrzeit-Pflicht bei Prüfungen (D46) gilt erst mit Datum.
- `AbgabeFormular`: Checkbox «Termin noch offen» blendet Datum und Zeit aus. Ohne JavaScript bleiben die Felder sichtbar, der Server entscheidet.
- **Achtung, heutiger Fehlerfall:** `istUeberfaellig('')` ergibt `true`, eine Abgabe ohne Datum wäre also überfällig. `deadlineZustand` bekommt darum den eigenen Zustand `ohne-termin` (vor der Überfällig-Prüfung, nach `erledigt`).
- Sortierung überall: ohne Termin **ans Ende** (`nachFrist`, `sortiereNachFrist`, `getDeadlines`; MongoDB sortiert `''` an den Anfang).
- Dashboard: zählt nicht zu «Überfällig», «Diese Woche» und «Nächste Abgaben», aber zu `gesamt` und im Modul zu «Offen». `naechste` pro Modul nie `''`. Kein `tageBis('')` (gibt `NaN`).
- Anzeige: «Termin offen» als neutraler Badge mit Text in Liste, Kanban und Modul-Space.
- Import-Vorschau: Eine angekreuzte Zeile ohne Datum wird als «Termin offen» gespeichert; der Text in der Zeile sagt das.
- **Neue Vorauswahl** (ersetzt die Regel aus 10f): Angekreuzt ist alles ausser Duplikaten und vergangenen Terminen. Unsichere Zeilen bleiben sichtbar markiert. Dazu «Alle auswählen» (ohne die schon vorhandenen Einträge) und «Keine auswählen».

**Akzeptanzkriterien**
- [x] 3DA-Import: Projektabgabe, Prüfung und Präsentation stehen nach «Übernehmen» im Modul, zwei davon mit «Termin offen»
- [x] Termin offen ist nirgends überfällig und zeigt nirgends `NaN`, leere Klammern oder «Invalid Date»
- [x] Datum später nachtragen geht über «Bearbeiten»; bei einer Prüfung wird dann die Uhrzeit verlangt
- [x] Ohne Häkchen bleibt das Datum Pflicht
- [x] Bestehende Tests grün, neue Tests für Zustand, Sortierung, Dashboard, Validierung, Import

---

## Teil B – Modul aus PDFs erstellen (Branch `feat/modul-aus-pdf`)

**Ziel:** Auf «Neues Modul» lädt man Modulbeschreibung und/oder Semesterprogramm hoch. Formular und Termine sind danach ausgefüllt. Man prüft, ergänzt und speichert alles mit einem Klick.

**Ablauf auf `/module/neu`**
1. Oben ein Kasten «Aus PDF ausfüllen» (Mockup M09) mit zwei Dateifeldern: Modulbeschreibung, Semesterprogramm. Beide freiwillig, mindestens eines. Das leere Formular darunter bleibt wie heute nutzbar.
2. `?/lesen` füllt Formular, Leistungsnachweise und Terminliste. Gespeichert wird nichts.
3. `?/speichern` prüft Modul **und** angekreuzte Termine. Bei einem Fehler wird nichts gespeichert, alle Eingaben bleiben. Erst Modul anlegen, dann `createDeadlines`; scheitert das zweite, das neue Modul wieder löschen. Danach in den Modul-Space, Toast «Modul DA mit 3 Terminen gespeichert».

**KI-Aufruf**
- **Ein** Aufruf mit beiden PDFs zusammen: So kann das Modell Doppeltes zusammenlegen (die Prüfung steht in beiden) und die Gewichtung aus der Modulbeschreibung zuordnen. Zählt als ein Import. Limits aus 10f bleiben (20 pro Semester, 300 pro Monat).
- `ki-import.js` erweitern, nicht kopieren: gemeinsamer Aufruf, zwei Schemas. Schutz aus 10f gilt weiter (Token-Zählung, 45 s, Key nur auf dem Server, PDF als fremder Inhalt).
- Beide Dateien zusammen höchstens 4 MB. Jede Datei einzeln mit `pruefePdf` prüfen.
- Leistungsnachweise ohne Termin im Semesterprogramm (z. B. Modulendprüfung) kommen als Eintrag mit «Termin offen» in die Liste. **Pass/Fail** und **0 %** mitnehmen. (Seit 10h gibt es dafür «Wann?» mit `TerminFelder.svelte`; die Uhrzeit ist freiwillig, D49.)
- Kürzel: Die KI schlägt aus «w.BA.XX.3ITPM-WIN.XX» den Kern vor («ITPM»), höchstens 10 Zeichen. Semester aus «Gültig ab 2026.HS» bzw. dem Programm, sonst das laufende.
- Dozierende: Modulverantwortung und Stellvertretung bzw. Dozierende aus dem Programm.

> **Stand nach 10j Teil A (D51):** Für Bewertung und Gewichtung eines Termins gibt es `pruefeBewertung` (`validierung.js`) und `BewertungFelder.svelte`; die Oberfläche baut auf `PdfAblage.svelte`, `Ladebalken.svelte` und `ImportListe.svelte` auf. `bewertung` heisst gespeichert `note` oder `passfail`, für Leistungsnachweise ebenso verwenden.

**Neue Felder am Modul** (alle freiwillig, alte Module bleiben gültig)

| Feld | Inhalt | Grenze |
|---|---|---|
| `sprache` | z. B. Deutsch | 40 Zeichen |
| `leistungsnachweise[]` | `name`, `form` (z. B. open book, Gruppenarbeit), `bewertung` (Note oder Pass/Fail), `gewichtung` (0–100, ganze Zahl), `dauer` (Minuten oder leer) | 10 Einträge |
| `praesenz` | Präsenzpflicht in ein bis zwei Sätzen | 500 Zeichen |
| `notizen` | **eigene Infos**, füllt die KI nie aus | 2000 Zeichen |

- Ergibt die Summe der Gewichtungen nicht 100 %, erscheint ein Hinweis, aber kein Fehler.
- Nicht übernehmen: Lernziele, Literatur, Workload (macht das Modul unübersichtlich).

**Modul-Space und Bearbeiten**
- Im Space neuer Abschnitt «Infos zum Modul»: Leistungsnachweise als Tabelle mit Gewichtung, Sprache, Präsenz, eigene Notizen. Leere Felder nicht anzeigen.
- «Bearbeiten» zeigt dieselben Felder; Leistungsnachweise hinzufügen und entfernen geht auch **ohne** JavaScript (leere Zusatzzeile, Zeile leeren = entfernen).
- «Bearbeiten» bekommt ebenfalls «Aus PDF ausfüllen» für bestehende Module: Es füllt **nur leere Felder**, eigene Eingaben werden nie überschrieben.

**Akzeptanzkriterien**
- [x] 3DA mit beiden PDFs: Name, Kürzel, HS26, 6 ECTS, Dozierende, 60 % Prüfung (60 Min., open book) und 40 % Projekt ausgefüllt; Prüfung nur **einmal** in der Terminliste
- [x] 3ITPM: 70 / 20 / 10 % und Pass/Fail mit 0 %; 3Pt: 50 / 50 % und Übungen Pass/Fail
- [x] Nur Modulbeschreibung, nur Semesterprogramm und ganz ohne PDF funktionieren
- [x] Kürzel schon vergeben: Fehler beim Feld, Termine und Angaben bleiben
- [x] Nichts erfunden: Was im PDF fehlt, bleibt leer
- [x] Eigene Notizen und geänderte Felder bleiben nach einem weiteren Import erhalten
- [x] Alte Module ohne die neuen Felder öffnen und speichern ohne Fehler
- [ ] Dauer mit beiden PDFs auf der Netlify-Preview gemessen, unter 30 s
- [x] 375 px und Tastatur bedienbar

---

## Auftrag
Pro Teil: Plan im Plan-Modus und auf Freigabe warten, Tests zuerst, `pr-reviewer`, PR, kein Merge ohne «merge #Nr». Bei Teil B zusätzlich `/security-check`. Messung in `docs/extensions/2026-12-23_pdf-import-messung.md` ergänzen. Für Screenshots zum fiktiven FS27-Programm eine passende **fiktive Modulbeschreibung** erstellen.

## Doku
README 4.1.3 erweitern (gleiche Erweiterung, kein neues Kapitel), 3.4.1/3.4.2 (Datenmodell), D48, US-17 abhaken, `prompts/README.md`, KI-Log, `ki-einsatz.md` §5, Plan §7, `SCREENSHOTS.md`, `CLAUDE.md`. Anlass (Test von Matteo auf der Preview) in README und D48 nennen.

## Modell und Werkzeuge
- **Plan, Security-Check, Review:** Opus · **Umsetzung:** Sonnet
- **Abweichungen:** Teil A: keine (Plan Opus 5.6, Umsetzung Sonnet 5.6)

## Ergebnis & eigene Anpassungen
**Teil A (23.12.):** wie im Rezept, dazu fünf Ergänzungen aus Planung und Freigabe (D48):
1. Duplikat gegenüber gespeicherten Abgaben auch, wenn eine Seite kein Datum hat.
2. Fehlermeldung, wenn Datum **und** Häkchen gesetzt sind.
3. Dashboard-Text «Keine kommenden Abgaben mit Termin (n ohne Termin)».
4. «Termin offen»-Badge auch bei erledigten Abgaben ohne Datum.
5. Innerhalb einer Liste gelten Einträge ohne Datum nie als doppelt; gleiche Titel bekommen die Woche angehängt (neues KI-Feld `woche`, Nachmessung).

**Teil B (23.12., D54 statt D48):** wie im Rezept, mit drei freigegebenen Abweichungen:
1. «Bearbeiten» übernimmt keine Termine, dafür gibt es den Import mit Duplikatschutz.
2. Nach dem Anlegen geht es immer in den Modul-Space, auch ohne PDF.
3. Der Entscheid heisst D54.

Offen: Dauer auf der Netlify-Preview. Einschränkung «nichts erfunden»: siehe [Messung](../extensions/2026-12-23_pdf-import-messung.md).

**Design-Nachtrag (24.12., nach Test auf der Preview):** Statt Kasten eine kompakte Zeile mit zwei Feldern, Formularseiten mittig mit höchstens 800 px, Kürzel, Semester und ECTS in einer Reihe (Nachtrag zu D54).

**Abnahme (24.12.):** Matteo hat auf der Preview von PR #104 das neue Design geprüft und 3Pt mit beiden PDFs gelesen und gespeichert; Termine und Details im Modul OK. Aus dem Test entstanden die Vorentscheide in [10l](10l_uebungen.md).
