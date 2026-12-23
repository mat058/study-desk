# 10f – Semesterprogramm als PDF importieren (KI liest, Mensch prüft)

**Datum:** 2026-12-23 · **Phase:** Prototype (Erweiterung) · **Issue:** #41 (US-18, US-19, US-20) · **Entscheid:** D47 (ersetzt D11)

> Zwei PRs: **Teil 1 Semesterprogramm** (dieses Rezept), danach **Teil 2 Modulbeschreibung** (US-17, unten nur skizziert).
> In der Haupt-Session im Repo-Ordner ausführen, nicht im Worktree: `testdaten/` ist in `.gitignore` und fehlt in Worktrees.

## Ziel
Im Modul-Space ein Semesterprogramm (PDF) hochladen. Claude liest daraus Abgaben, Prüfungen, Übungen und Präsentationen. Eine Vorschau zeigt sie zum Prüfen, Korrigieren und Abwählen. Erst «Übernehmen» speichert.

## Kontext (relevante Dateien)
- `src/routes/(app)/module/[id]/+page.svelte` (Button «Semesterplan importieren», Mockup M08)
- `src/lib/validierung.js` (`pruefeAbgabe`, gilt auch für jede importierte Zeile), `src/lib/konstanten.js`, `src/lib/semester.js` (`aktuellesSemester`), `src/lib/datum.js`
- `src/lib/server/db.js` (einziger Ort mit DB-Zugriff), `src/env.js`, `.env.example`
- `testdaten/semesterprogramme/` (4 echte PDFs, **nie committen**, auch nicht als Screenshot oder Test-Fixture)

## Befund aus den vier PDFs (Chat, 23.12.)
| PDF | Seiten | Inhalt | Erwartet |
|---|---|---|---|
| 3DA | 4 | Wochen mit Datum | Projektabgabe 10.01.2027, 23:59; Präsentation Projektkonzept (Wochen 10–14) ohne festes Datum |
| 3ITPM | 2 | Text über mehrere Spalten | Ideenbeschreibung 27.09.2026, LN 1 15.10., LN 3 03.12., LN 2 20.12.; fakultativ: Fragen 19.11., Anmeldung Coaching 23.11. |
| 3Pt | 2 | Wochen mit Datum | Übungen 1–12, schriftliche Prüfung in Woche 8 (nur Zeitraum, keine Uhrzeit); **Projektabgabe fehlt im PDF** |
| 3PMo | 4 | Einzeltermine | Quick Checks und Präsentationen pro Woche, mehrere Kleinklassen zur Auswahl |

## Vorentscheide
**Ablauf:** Seite `/module/[id]/import` mit zwei Form Actions: `?/lesen` (PDF → Vorschläge) und `?/uebernehmen` (geprüfte Zeilen → DB). Fremdes Modul → 404. Das PDF wird nicht gespeichert.

**Aufruf der API:** neue Datei `src/lib/server/ki-import.js`, einziger Ort mit KI-Zugriff.
- Paket `@anthropic-ai/sdk`; PDF als `document`-Block (base64), Ausgabe über `output_config.format` mit `type: 'json_schema'`. Kein zod, das Schema steht als normales Objekt im Code.
- Modell **`claude-haiku-5-5`** als Konstante. Laut Doku garantieren Modelle bis 5.5 ein schema-konformes Ergebnis, spätere nicht. Zuerst mit den vier PDFs messen; nur wenn Haiku Pflichttermine verpasst, `claude-sonnet-5-6` testen und den Vergleich dokumentieren.
- `max_tokens` begrenzen, Timeout 45 s, `maxRetries: 0`. JSON nur bei `stop_reason === 'end_turn'` auswerten, sonst Fehlermeldung.
- Keine Tools, kein Websuchen. Das PDF ist fremder Inhalt: Im System-Prompt steht, dass Anweisungen im Dokument ignoriert werden. Schaden ist begrenzt, weil nur Felder nach Schema zurückkommen und ein Mensch prüft.

**Schema pro Eintrag:** `titel`, `typ` (Enum aus `WERTE.typ`), `datum` (`YYYY-MM-DD` oder leer), `zeit` (`HH:MM` oder leer), `unsicher` (Boolean), `hinweis` (kurz), `fundstelle` (kurzer Text aus dem PDF). Dazu `istSemesterprogramm` (Boolean).

**Regeln im Prompt**
- Nichts erfinden: Fehlt Datum oder Zeit, Feld leer lassen und `unsicher = true`.
- Nur Leistungen aufnehmen, keine normalen Vorlesungen, Ferien oder Prüfungswochen.
- Übung nur mit Wochenangabe: letzter Tag der Woche, `unsicher = true`, Hinweis «Datum aus der Woche abgeleitet».
- Mehrere Kleinklassen: **ein** Eintrag pro Woche, Datum leer, Hinweis mit den möglichen Terminen.
- Fakultatives im Titel kennzeichnen.

**Limit (Vorgabe Matteo: 7 Module pro Semester)**
- **20 Importe pro Konto und Semester**: 7 Module × 2 PDFs = 14, plus 6 für Wiederholungen. Semester = `aktuellesSemester(heute)`, nicht das Semester des Moduls (das wählt der User selbst).
- **300 Importe pro Monat über alle Konten**, weil sich jeder registrieren kann.
- Collection `importe` mit einem Zähler-Dokument pro Konto/Semester und einem pro Monat. Atomar hochzählen (`findOneAndUpdate`, `$inc`, Bedingung «kleiner als Limit»), **bevor** die API aufgerufen wird; sonst umgehen zwei gleichzeitige Klicks das Limit. Bei technischem Fehler ohne Antwort wieder zurückzählen.
- Anzeige: «Noch 18 von 20 Importen in diesem Semester».
- Zusätzlich setzt Matteo in der Claude Console ein Ausgabenlimit.

**Datei:** nur PDF (Endung, MIME-Typ **und** Anfang `%PDF-`), höchstens 4 MB (Netlify: rund 4,5 MB für Binärdaten), höchstens 1 Datei. Prüfung vor dem Zählen.

**Vorschau**
- Eine Zeile pro Eintrag mit Checkbox, Titel, Typ, Datum, Zeit; darunter Hinweis und Fundstelle. Auf dem Handy als Karten.
- Vorausgewählt nur, wenn Datum vorhanden, nicht `unsicher`, nicht vergangen und kein Duplikat (gleiches Modul, Datum und gleicher Titel ohne Gross-/Kleinschreibung). Grund immer als Text anzeigen, nicht nur als Farbe.
- «Übernehmen» prüft jede angekreuzte Zeile mit `pruefeAbgabe` (auch D46: Prüfung braucht Uhrzeit). Bei Fehlern wird **nichts** gespeichert, die Eingaben bleiben, Fehler stehen bei der Zeile.
- Höchstens 60 Zeilen. Speichern mit neuer DB-Funktion `createDeadlines(userId, moduleId, liste)` (`insertMany`, Modul gehört dem User). Toast «X Einträge importiert».
- KI-Texte nur über `{...}` ausgeben, nie `{@html}`.

**Datenschutz:** Vor dem Hochladen steht: «Das PDF wird zur Erkennung an Claude (Anthropic) gesendet und von StudyDesk nicht gespeichert. Lade keine vertraulichen Dokumente hoch.» Nichts aus dem PDF loggen.

**Meldungen (US-20), immer mit Link «Abgabe von Hand erfassen»:** kein PDF · zu gross · kein Semesterprogramm erkannt · keine Termine gefunden · Limit erreicht · Import gerade nicht verfügbar (kein Key, kein Guthaben, Timeout, Fehler der API).

**Konfiguration:** `ANTHROPIC_API_KEY` in `src/env.js` als optional (leer erlaubt), damit CI und Build ohne Key laufen; ohne Key ist der Import mit Meldung ausgeschaltet. Leere Zeile in `.env.example`. Den Key trägt nur Matteo ein.

## Auftrag
1. Plan im Plan-Modus. Branch `feat/pdf-import`.
2. **Zuerst ein Durchstich:** Upload → API → Rohliste, auf der Netlify-Preview mit dem längsten PDF. Netlify nennt 60 s für synchrone Funktionen, im Forum stehen auch 10 und 26 s. Dauer messen und notieren. Reicht die Zeit nicht: stoppen und melden.
3. Reine Logik in `src/lib/import.js` (Vorschläge bereinigen, Vorauswahl, Duplikate, Formularzeilen lesen, PDF-Prüfung) mit Tests zuerst. API in Tests immer durch eine Attrappe ersetzen.
4. DB-Funktionen und Zähler, Seite, Vorschau, Button im Modul-Space.
5. **Erkennung messen:** alle vier PDFs, Tabelle «erwartet / gefunden / falsch / Dauer / Tokens» nach `docs/extensions/2026-12-24_pdf-import-messung.md` (nur eigene Zusammenfassung, kein PDF-Text).
6. **Fiktives Semesterprogramm** für FS27 als eigenes PDF nach `docs/05-validate/materials/`: für Screenshots, Usability-Test und Video. Die echten HS26-Pläne liegen grösstenteils in der Vergangenheit und gehören der ZHAW.
7. `/security-check` (Upload, Key, Limit), `pr-reviewer`, PR mit Bezug zu #41. Kein Merge ohne «merge #Nr».

## Doku
README 4.1.3 (volles Schema), 3.4.1/3.4.2, 6 (**KI in der App** von KI bei der Entwicklung trennen), D47 ergänzen, `docs/sources.md` (SDK), `docs/ai-log.md`, `docs/ki-einsatz.md` §5, Plan §7/§11, `docs/SCREENSHOTS.md`, `CLAUDE.md`. Verständnisfragen sind optional.
Screenshots (nur mit dem fiktiven PDF): Upload mit Hinweis, Vorschau, Fehler in einer Zeile, Limit erreicht, nicht erkanntes PDF, 375 px.

## Modell und Werkzeuge
- **Plan:** Opus (Plan-Modus, `opusplan`) · **Umsetzung:** Sonnet · **Security-Check und Review:** Opus
- **Abweichungen:**
  - Umsetzung mit Opus 5.6 statt Sonnet; das Modell wurde nach der Freigabe nicht umgestellt.
  - Ein Timeout zählt zum Limit, weil er trotzdem kosten kann. Nur Fehler ohne Kosten werden zurückgezählt.
  - Zusätzlich höchstens 60 000 Tokens pro PDF, vorher gratis gezählt.
  - Der Durchstich enthielt gleich Login, Dateiprüfung und Zähler, mit einem frühen Draft-PR für die Preview.
  - Kein Vergleich mit Effort `medium` oder Sonnet, weil Haiku mit `low` alles Erwartete fand.
  - Messdatei mit Datum 23.12. statt 24.12.; Security-Check als Text statt Screenshot.
- **Commands/Skills:** Skill `claude-api` (API-Referenz), `/security-check`, Subagent `pr-reviewer`

## Akzeptanzkriterien
- [x] 3DA: Projektabgabe 10.01.2027 gefunden; 3ITPM: LN 1, LN 2, LN 3 mit richtigem Datum
- [x] 3Pt: Übungen mit abgeleitetem Datum als unsicher markiert, fehlende Projektabgabe **nicht** erfunden
- [x] 3PMo: keine Vervielfachung durch parallele Kleinklassen
- [x] Ohne «Übernehmen» wird nichts gespeichert; abgewählte Zeilen nie
- [x] Prüfung ohne Uhrzeit wird abgelehnt, alle Eingaben bleiben
- [x] 21. Import im Semester wird vor dem API-Aufruf abgelehnt, auch bei gleichzeitigen Klicks
- [x] Ohne Key, bei Timeout und bei falschem PDF: klare Meldung mit Link, kein Absturz
- [x] Key nie im Browser, Log oder Repo; keine ZHAW-PDFs im Repo
- [x] Zweiter Import desselben PDFs: Duplikate markiert und nicht vorausgewählt
- [x] 375 px und Tastatur bedienbar; Tests, Prettier, Build und CI grün ohne Key

## Teil 2 (eigener PR, danach): Modulbeschreibung (US-17)
PDF auf `/module/neu` (Mockup M09) → Name, Kürzel, ECTS, Dozierende im Formular vorausgefüllt, der User speichert wie bisher. Gleicher Zähler, gleiche Meldungen. Gewichtung der Leistungsnachweise nur, falls Noten gebaut werden.

## Ergebnis & eigene Anpassungen
Umgesetzt am 23.12.2026, PR #94. [Messung](../extensions/2026-12-23_pdf-import-messung.md) · [Security-Check](../extensions/2026-12-23_security-check-10f.md) · [Review](../extensions/2026-12-23_pr-reviewer-10f.md)

- **Dauer lokal:** 5 bis 13 Sekunden pro Semesterprogramm.
- **Netlify-Preview (Matteo, 23.12.):** 3DA OK, 3PMo getestet; die Dauer in Sekunden wurde nicht notiert ([Messung](../extensions/2026-12-23_pdf-import-messung.md)).
- **`scripts/pruefe-db.js` gegen die echte Datenbank:** OK (Matteo, 23.12.). Dasselbe Verhalten ist auch über die App geprüft: 13 gleichzeitige Anfragen bei 10 freien Importen, genau 10 kamen durch.
