# 06 – Abgaben: Liste, erfassen, bearbeiten, löschen, Statuswechsel (AP 6)

**Datum:** 2026-12-01 · **Phase:** Prototype · **Issue:** #22, #23, #24, #25 (US-09–US-12, Teile von US-13/US-14; D26, D30)

## Ziel
Der Hauptworkflow der App: Abgaben (Deadlines) pro Modul erfassen, in einer Liste sehen, bearbeiten, löschen und den Status mit einem Klick wechseln – mit Feedback (Toast), Fehlern am Feld und sichtbarem «Überfällig». Damit ist der Mindestumfang End-to-End durchspielbar.

## Kontext (relevante Dateien)
Requirements US-09 bis US-14; Plan Abschnitte 3 (Routen `/abgaben`, `/abgaben/neu`, `/abgaben/[id]`), 4 (`AbgabenTabelle.svelte`, `AbgabeFormular.svelte`, `Badge.svelte`), 6 (Collection `deadlines`: `moduleId`, `titel`, `typ`, `datum` `YYYY-MM-DD`, `zeit` `HH:MM`, `prioritaet`, `status`, `notiz`), 7 (AP 6); Mockup **M04** (Liste mit Modul-Badge, Typ, Deadline, Prio-Badge, Status-Dropdown, «Bearbeiten»; Filterzeile; Kopf «12 Einträge · HS26»), **M06** (Formular: Titel*, Modul*, Typ, Deadline Datum + Zeit, Priorität und Status als Segment-Buttons, Notiz, Löschen links), **M14** (Rückfrage); Mockup-Review-Befunde **4** («7 von 12 Einträgen»), **5** (Badge «Überfällig» zusätzlich zur roten Farbe), **6** (Toast nach Speichern), **7** (eingegebene Werte in normaler Textfarbe). Vorhanden: `db.js` (`getDeadlines(userId, {moduleId, status})`, `getDeadline`, `createDeadline`, `updateDeadline`, `deleteDeadline`, `getModules`), `validierung.js` (`pruefeAbgabe`, getestet), `konstanten.js` (`TYPEN`, `STATI`, `PRIORITAETEN`, Standardwerte), `datum.js` (`istUeberfaellig`, `tageBis`, `formatiereDatum`, `heuteZuerich`), AP-4-Toast (`setzeFlash`), AP-5-Komponenten (`Rueckfrage.svelte`, `LeerZustand.svelte`, `Feld.svelte`, `Button.svelte`, Radio-Muster aus `ModulFormular.svelte`), Platzhalter `src/routes/(app)/abgaben/+page.svelte`.

## Vorentscheide (Chat, 01.12.)
- **Umfang AP 6 = Mindestumfang**: Liste, Formular (neu/bearbeiten), Löschen mit Rückfrage, Statuswechsel per Klick, Filter **Status** («Offen + In Arbeit» als Standard, «Alle», «Erledigt») und **Modul** – beide als `<select>` per GET (`?status=…&modul=…`), wie der Semester-Filter in AP 5. **Suche, Typ-Filter, Sortierung nach Priorität und Kanban kommen später als Erweiterung** (Plan §9 Zeile «Kanban + Filter/Sortierung»); Sortierung jetzt fest nach Datum/Zeit aufsteigend.
- **Kopfzeile** «7 von 12 Einträgen · HS26» (Befund 4): sichtbare Anzahl von Gesamtanzahl; Semester = aktuelles Semester aus `semester.js`.
- **Zeile** (Desktop als Tabelle, unter 768 px als Karten): Titel · Modul-Badge (Kürzel in der Modulfarbe, `Badge.svelte`) · Typ · Deadline (formatiert `18.11.26`; überfällig = rote Farbe **plus** Badge «Überfällig», Befund 5; nur für Status ≠ erledigt) · Prio-Badge · **Status als Button** («Offen» → «In Arbeit» → «Erledigt» → «Offen», Form Action `status`, kein JavaScript nötig, US-12) · Link «Bearbeiten». Erledigte Zeilen ausgegraut (US-12), Titel durchgestrichen nicht nötig.
- **Formular als eigene Seite** (D26): `/abgaben/neu` und `/abgaben/[id]`. Felder nach M06: Titel*, Modul* (`<select>` der eigenen Module, neuestes Semester zuerst; Vorauswahl über `?modul=<id>` für den Modul-Space in AP 8), Typ (`<select>`), Deadline als `type="date"` + `type="time"` (Standard 23:59), Priorität und Status als Radio-Segmente (Standard mittel/offen), Notiz `<textarea>` (US-14). Eingegebene Werte in `--farbe-text` (Befund 7). Löschen nur auf der Bearbeiten-Seite, rot, mit `Rueckfrage.svelte` («Abgabe «Serie 7» endgültig löschen?»). Kein Änderungsprotokoll (US-15, Could).
- **Ohne Module keine Abgabe**: hat der User noch kein Modul, zeigt `/abgaben/neu` statt des Formulars einen Hinweis mit Link «Zuerst ein Modul anlegen» (`/module/neu`). Leer-Zustände: keine Abgaben → `LeerZustand` mit Button «+ Abgabe»; Filter ohne Treffer → «Keine Einträge für diesen Filter» mit Link «Filter zurücksetzen» (US-13).
- **Toasts**: «Abgabe «Serie 7» gespeichert.» / «… gelöscht.» / Statuswechsel ohne Toast (die Zeile ändert sich sichtbar – kein Toast-Spam); Abgabe nicht mehr vorhanden → roter Toast wie in AP 5 (`nichtGefunden`-Muster).
- **Sicherheit wie bisher**: alle DB-Aufrufe mit `userId`; `moduleId` aus dem Formular muss dem User gehören (`db.js` prüft, Ergebnis `null` → Fehler am Feld «Bitte ein Modul wählen.»); Status-Action nimmt nur Werte aus `STATI`.
- **Reine Logik mit Tests**: `naechsterStatus(status)`, `filtereAbgaben(abgaben, {status, modulId})`, `zaehleEintraege` (sichtbar/gesamt), `deadlineZustand(abgabe, jetzt)` → `'ueberfaellig' | 'heute' | 'offen' | 'erledigt'`; Datumslogik ausschliesslich über `datum.js` (Europe/Zurich).
- **Seed erweitern** (`scripts/seed.js`): zu den fünf Modulen rund zwölf Abgaben wie in M04 (Übung 4 MA überfällig, Übung 10 RE/DA, Mockups Figma PT, Serie 7 MA, Zwischenprüfung MA, Usability-Test PT …) mit Daten **relativ zum heutigen Datum** (−3 Tage bis +25 Tage), Status gemischt, einige erledigt; Duplikat-Schutz über Titel + Modul. Das Skript kann Claude Code nicht ausführen (Hook) – Matteo startet es später; für Screenshots Testdaten über die Oberfläche anlegen (mind. eine überfällige, eine heutige, eine erledigte).

## Auftrag
Branch: `feat/abgaben` (von `main` nach dem Merge von #59). Plan zuerst schriftlich in der Antwort, dann umsetzen:

```
Arbeitspaket 6 aus dem Implementierungsplan (#22–#25; US-09 bis US-12). Vorentscheide stehen in docs/prompts/06_abgaben.md – halte dich daran.

1. Reine Logik mit Vitest (src/lib/abgaben.js): naechsterStatus, filtereAbgaben, zaehleEintraege, deadlineZustand; Badge.svelte (Modul-Kürzel in Modulfarbe, Prio, «Überfällig», Status) wiederverwendbar.
2. /abgaben: load lädt eigene Abgaben + Module (ein Aufruf je), Filter aus der URL, Kopfzeile «x von y Einträgen · HS26»; AbgabenTabelle.svelte (Tabelle ≥ 768 px, Karten darunter), Status-Button als Form Action `status` (id + nächster Status, nur Werte aus STATI), Link «Bearbeiten», Button «+ Abgabe»; Leer-Zustände (keine Abgaben / Filter ohne Treffer).
3. /abgaben/neu und /abgaben/[id] mit gemeinsamer AbgabeFormular.svelte: Felder nach M06, Vorauswahl ?modul=, Fehler am Feld + Eingaben bleiben stehen (pruefeAbgabe), moduleId muss dem User gehören; Actions speichern/loeschen, Rueckfrage.svelte beim Löschen; nicht gefunden → roter Toast + redirect /abgaben; fremde/ungültige ID → 404 mit Sidebar.
4. Nach Speichern/Löschen Toast + redirect zu /abgaben (Standardfilter). Erledigte Zeilen ausgegraut; überfällig rot + Badge.
5. scripts/seed.js um die Abgaben erweitern (relativ zu heute, Duplikat-Schutz Titel + Modul); README-Abschnitt «Testdaten» ergänzen.
6. Platzhaltertext auf /abgaben entfernen; <title> pro Seite; Sidebar-Zähler nicht nötig.
7. Im Browser prüfen (Desktop + 375 px): anlegen (Fehler: leerer Titel, kein Modul, Datum leer/ungültig), bearbeiten vorausgefüllt (inkl. Radio-Segmente), Statuswechsel dreimal im Kreis, Filter Status/Modul, überfällige Abgabe (Datum gestern) mit Badge, erledigte ausgegraut, löschen mit Rückfrage, fremde ID → 404, roter Toast über zweiten Tab, Tastatur (Segmente mit Pfeiltasten, Dialog mit Escape), Modul löschen mit Abgaben → Rückfrage nennt die Anzahl (D30, jetzt mit echten Daten belegbar).

Erkläre mir danach in einfachen Worten: wie der Status-Button ohne JavaScript funktioniert (Formular pro Zeile, Action, redirect) und warum die Server-Action den Status nicht einfach aus dem Formular übernimmt, sondern selbst den nächsten berechnet.
```

## Modell und Werkzeuge
- **Plan:** Opus · **Umsetzung:** laut D29 Sonnet; im autonomen Lauf vom 01.12. Opus für beides (kein Modellwechsel ohne Matteo – Abweichung mit Grund ins KI-Log) · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen** mit Grund hier notieren: Opus für Plan und Umsetzung (D38). Branch von `docs/ap5-abschluss` statt `main`, weil #61 noch nicht gemergt ist (gestapelte PRs, D38). Filter mit sichtbarem Button «Anzeigen» statt Auto-Absenden (Lehre aus Review AP 5). Status-Button statt Dropdown wie im Mockup (ein Klick). Toast beim Statuswechsel nur, wenn die Zeile aus dem Filter fällt (Review). Seed-Daten in eigener Datei `scripts/seed-daten.js` mit Tests, weil Claude Code den Seed nicht selbst ausführen kann.
- **Commands/Skills:** Browser-Pane der Desktop-App, Subagent `pr-reviewer` (Bericht `docs/extensions/2026-12-01_pr-reviewer-ap6.md`); `/doku-check` und `/session-end` nicht ausgeführt (autonomer Lauf, Matteo abwesend)

## Akzeptanzkriterien (US-09–US-12, präzisiert)
- [x] Pflichtfelder Titel, Modul, Datum; Typ/Priorität/Status mit Standardwerten; Fehler am Feld, Eingaben bleiben stehen; `moduleId` fremder Module wird abgelehnt
- [x] Nach dem Speichern Toast, Eintrag in der Liste, nach Neuladen noch da; Bearbeiten vorausgefüllt; Löschen nur nach Rückfrage, mit Toast
- [x] Statuswechsel mit einem Klick in der Liste (ohne Formular, ohne JavaScript); erledigte Zeilen ausgegraut
- [x] Überfällige Abgaben rot **und** mit Badge «Überfällig»; Kopfzeile «x von y Einträgen · Semester»; Filter Status + Modul per GET; «Keine Einträge» bei leerem Filter
- [x] Ohne Module Hinweis statt Formular; Leer-Zustand ohne Abgaben
- [x] Fremde oder ungültige `/abgaben/[id]` → 404 mit Sidebar; roter Toast bei nicht mehr vorhandener Abgabe
- [x] Modul löschen zeigt die Anzahl der mitgelöschten Abgaben (D30) – jetzt mit echten Daten geprüft
- [x] 375 px: Karten statt Tabelle, alles bedienbar
- [ ] Seed legt die Abgaben an (Matteo führt aus), zweiter Lauf ohne Duplikate
- [x] Tests grün (neue reine Funktionen), Prettier sauber, `pr-reviewer` ohne offene Muss-Punkte, Originalbericht in `docs/extensions/`
- [x] Screenshots → `docs/04-prototype/screenshots/2026-12-0X_ap6_*`: `abgaben-liste` (mit überfälliger + erledigter Zeile), `abgabe-neu-fehler`, `abgabe-bearbeiten`, `abgabe-loeschen-rueckfrage`, `abgaben-leer`, `abgaben-filter-leer`, `abgaben-handy`, `modul-loeschen-mit-abgaben` (Rückfrage mit Anzahl)
- [x] Doku: README 3.4.1 (Liste, Formular, Statuswechsel, Überfällig, Leer-Zustände; Befunde 4–7 als erledigt), 3.4.2 (Routen, Komponenten, `abgaben.js`, Ablauf Status-Action), Entscheide (Umfang AP 6 vs. Erweiterung, Status-Button, Filter per GET, kein Toast beim Statuswechsel) in `docs/decisions.md`, KI-Log, Plan §7 (AP 6) und §9 (Filter/Suche/Sortierung als Erweiterung präzisiert), `docs/SCREENSHOTS.md`, Mockup-Review-Tabelle M04/M06/M14 «Ergebnis», `CLAUDE.md`-Status
- [ ] Ich kann den Status-Wechsel ohne JavaScript erklären

## Nach der Umsetzung
1. `@agent-pr-reviewer prüfe dieses Arbeitspaket` → Befunde beheben, Originalbericht nach `docs/extensions/` (relative Pfade)
2. Browser-Test (Desktop + Handy), Verständnisfrage beantworten
3. `/doku-check`, `/session-end`
4. Commits auf `feat/abgaben`, Pull Request, Checks grün – **kein Merge** («merge #Nr» kommt von Matteo)

## Ergebnis & eigene Anpassungen
- **Umgesetzt (01.12., Branch `feat/abgaben`, autonomer Lauf):** `abgaben.js` und `datum.js` mit Tests (202 insgesamt), vier Komponenten, drei Seiten, Seed mit zwölf Abgaben, Doku (D38, D39). Prettier und Build grün.
- **Im Browser geprüft:** alles aus Auftrag Punkt 7, dazu das fremde Modul beim Speichern (abgelehnt) und der Zugriff aus einem zweiten Konto (404, Status/Speichern/Löschen nur roter Toast, Daten unverändert). Seed nicht ausgeführt (Matteo).
- **Review `pr-reviewer`:** «erst nachbessern». Muss: Toast, wenn die Zeile aus dem Filter fällt; KI-Doku; Rezept und Bericht – erledigt. Sollte, umgesetzt: Modul-Auswahl, Feld `von` gegen Doppelklick/veralteten Tab, Status-Button mit «›», eigene Farbe für «Heute». Kann, umgesetzt: Modulname für Screenreader und als Tooltip, eine Konstante `MS_PRO_TAG`, Kommentare (Modulo, Svelte-Spezialitäten), zwei `await` statt `Promise.all`, Mockup-Abweichung M06 notiert. Offen (Kann): Spaltennamen in den Handy-Karten für Screenreader, doppeltes `nichtGefunden()`, `.button`-Styles mehrfach.
- **Verständnisfragen:** (1) Wie funktioniert der Status-Button ohne JavaScript (Formular pro Zeile, Action, redirect)? (2) Warum schickt das Formular nur ID und `von`, nicht den neuen Status, und was passiert bei einem Doppelklick? (3) Was verhindert eine fremde `moduleId` oder ein manipuliertes `filterModul`?
- **Offen für Matteo:** Test-Konten `ap6-test@example.com` und `ap6-test2@example.com` löschen; Seed zweimal ausführen (Abgaben, keine Duplikate).
