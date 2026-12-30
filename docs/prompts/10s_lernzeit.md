# 10s – Lernzeit

**Datum:** 2026-12-30 · **Phase:** Prototype (Erweiterung) · **Issue:** neu anlegen (US-33 bis US-35, Epic E7)

## Ziel
Studierende halten fest, wie viel sie pro Modul lernen, und sehen auf dem Dashboard, wie die Woche läuft. Vorlage ist das Mockup [M11](../03-decide/mockup-2026-11-29/2026-11-29_m11-lernzeit.png), **nicht mehr als dort** (Entscheid Matteo, 30.12.).

## Kontext
- Start erst, wenn 10r Teil A bis F fertig sind: Das Dashboard ändert sich dort. Eigener Branch `feat/lernzeit`, eigener PR.
- Datum immer in Zürcher Zeit (`datum.js`), Woche Montag bis Sonntag wie auf dem Dashboard.
- Farben und Bausteine der App, nicht das alte Grün des Mockups.

## Auftrag (Tests zuerst, je Teil ein Commit)

**A – Sessions von Hand (US-34)**
1. Neue Collection `lernzeiten`: `userId`, `moduleId`, `datum`, `minuten`, `notiz`, `art` (`manuell` oder `timer`), `createdAt`. Index auf `userId` und `datum`.
2. Seite `/lernzeit`, Eintrag «Lernzeit» in der Sidebar zwischen «Module» und «Noten». Icon `timer` von Lucide wie im Mockup.
3. «+ Session nachtragen»: Modul (nur aus dem laufenden Semester), Datum (Vorgabe heute, nicht in der Zukunft), Dauer in Stunden und Minuten (mindestens 1 Minute, höchstens 24 Stunden), Notiz freiwillig. Bearbeiten und Löschen mit Rückfrage.
4. Tabelle «Letzte Sessions»: die neusten 10, «Alle anzeigen» für den Rest.

**B – Diese Woche (US-35)**
5. Karte «Diese Woche pro Modul»: ein Balken pro Modul des laufenden Semesters in dessen Modulfarbe, dazu die Zeit als Text. Module ohne Lernzeit stehen mit «0 h» da.
6. Wochenziel in Stunden: freiwillig, in den Einstellungen. Ohne Ziel gibt es weder Balken noch Prozentzahl.
7. **Dashboard:** Karte «Lernzeit diese Woche» mit Total, Ziel (falls gesetzt) und Link auf `/lernzeit`. Die vier Kennzahlen bleiben; einen Platz ohne Lücke bei 1440 px und 390 px im Plan vorschlagen.

**C – Timer (US-33), zuletzt**
8. Start, Pause, «Stopp & speichern», ein laufender Timer pro Konto. Der Start steht **in der Datenbank**, nicht nur im Browser: So läuft er nach Neuladen, Seitenwechsel und auf dem Handy weiter. Die Dauer rechnet der Server, die Anzeige im Browser zählt nur mit.
9. Vergessener Timer: Nach 12 Stunden nicht still speichern, sondern beim Stoppen die Dauer zum Korrigieren zeigen. Unter 1 Minute wird nichts gespeichert, mit Meldung.
10. Ohne JavaScript gehen Start und Stopp, nur die laufende Anzeige fehlt.

**Mitziehen**
- `konto-loeschen.js`: `lernzeiten` gehört in die Liste, sonst bleiben nach dem Löschen Daten zurück. Ebenso `/datenschutz` und `scripts/pruefe-db.js`.
- Modul löschen: Seine Sessions werden mitgelöscht, die Rückfrage nennt sie.
- Frühere Semester: Sessions bleiben gespeichert.
- Demo-Konto: `seed.js` legt ein paar Sessions an.

**Nicht umsetzen:** «Widgets anpassen» (M17), Statistik über mehrere Wochen, Erinnerungen, Export.

## Dokumentation
- D64, README 4.1 (neue Erweiterung nach Schema, mit Abweichungen vom Mockup), Datenmodell in 3.4.2, Requirements US-33 bis US-35, KI-Log, `ki-einsatz.md`, `SCREENSHOTS.md`, `sources.md` (Icon), Testplan prüfen (neuer Eintrag in der Sidebar).

## Modell und Werkzeuge
- **Plan:** Opus (Plan-Modus, `opusplan`) · **Umsetzung:** Sonnet · **Review:** Subagent `pr-reviewer` (Opus) · `/security-check` (neue Collection, Zugriff nur auf eigene Daten)
- **Abweichungen:** _keine_

## Akzeptanzkriterien
- [ ] Session von Hand erfassen, bearbeiten, löschen; Balken und Dashboard stimmen danach
- [ ] Timer läuft nach Neuladen und in einem zweiten Browser weiter; Doppelklick auf «Stopp» speichert einmal
- [ ] Session über Mitternacht und am Sonntagabend zählt in der richtigen Woche (Datum des Starts)
- [ ] Fremde Sessions und Module sind über direkt gesendete Formulare nicht erreichbar
- [ ] Konto löschen entfernt auch die Lernzeiten
- [ ] 390 px und 1440 px, Tastatur, ohne JavaScript; Tests, Lint und Build grün; kein Merge ohne «merge #Nr»

## Ergebnis & eigene Anpassungen
Ausgeführt am 30.12.2026 mit PR #128: Teile A bis C, die Dashboard-Karte nach dem Merge von 10r (unter den vier Kennzahlen, über die ganze Breite). Abweichungen vom Rezept: Issue #44 weiterverwendet; «Verwerfen» und Korrekturfelder ab 12 Stunden (D64). Offen: `pruefe-db.js` gegen Atlas und Test auf der Preview (Matteo).
