# 10k – Seite «Noten»: Gesamtschnitt über alle Semester

**Datum:** 2026-12-23 · **Phase:** Prototype (Erweiterung) · **Issue:** US-31 (Nummer im Board nachsehen, sonst neu anlegen) · **Vorgänger:** 10j B, 10j C und 10g Teil B gemergt · **Entscheid:** nächste freie Nummer (voraussichtlich D55)

> Kommt vor dem Kalender (Entscheid Matteo, 23.12.). 10i darf parallel in einem Worktree laufen, Noten wird zuerst gemergt.

## Ziel
Eine Seite zeigt den Gesamtschnitt über alle Semester. Wer StudyDesk erst im 3. Semester entdeckt, trägt frühere Module mit Name, ECTS und Note nach.

## Kontext
- Mockup in Figma, Seite «2 Mockup»: M20 Noten (43:384), M21 Frühere Module nachtragen (43:566). M12 ist die alte Fassung aus Übung 10.
- `src/lib/navigation.js`, `db.js` (`MODUL_FELDER`, `getModules`), `semester.js` (`semesterWert`), `validierung.js`, Dashboard-Karte «Notenschnitt» (D40)
- Studienordnung ZHAW SML, § 13, 17, 22: https://www.lexfind.ch/tol/23638/de (abgerufen 23.12.2026) → `docs/sources.md`

## Vorentscheide
**Regeln** (reine Funktionen in `src/lib/noten.js`, Tests zuerst)
- Schnitt = Σ(Note × ECTS) / Σ ECTS, nur Module mit Note. Ungerundet rechnen, zwei Stellen anzeigen. Die Studienordnung nennt keine Rundungsregel.
- Plus/Minus = (Note − 4) × ECTS. Minuscredits = Summe der Minuswerte als positive Zahl. Pluspunkte gleichen sie **nicht** aus.
- Grenzen: 12 im Assessment, 18 im Hauptstudium, getrennt gezählt. Beide Zahlen als Konstanten mit Quelle.
- Phase aus **einer** Angabe pro User: `assessmentBis` (z. B. «FS26»). Semester bis und mit diesem gehören zum Assessment, spätere zum Hauptstudium. Ohne Angabe gilt alles als Assessment.
- Die App sagt nie «bestanden»: Dafür gelten weitere Bedingungen (z. B. 240 bzw. 480 Notenpunkte, keine Note 1). Ein kurzer Satz weist darauf hin, dass der Notenausweis der ZHAW gilt.

**Daten**
- `modules` bekommt `note` (Zahl 1.0–6.0 oder leer) und `nurNote` (true bei nachgetragenen Modulen). Alte Module ohne diese Felder bleiben gültig, keine Migration.
- `getModules` lässt `nurNote` weg, damit nachgetragene Module nicht in Modulübersicht, Auswahllisten und Dashboard auftauchen. Eine eigene Funktion liefert alle Module für die Noten. Auch `/module/[id]` darf ein `nurNote`-Modul nicht öffnen.
- Die Modulnote ist die Endnote und wird von Hand eingetragen. Sie wird **nicht** aus den Noten der Termine berechnet (Idee für später).

**Seite `/noten`**
- Eintrag «Noten» in der Sidebar (Lucide-Icon, Quelle ergänzen).
- Vier Kennzahlen: Gesamtschnitt, neustes Semester, ECTS mit Note (/ 180), Minuscredits der laufenden Phase mit Balken. Der Balken hat auch einen Text und warnt nicht nur mit Farbe.
- Pro Semester eine Karte (`<details>`), neustes zuerst und offen. Trennzeile «Assessment abgeschlossen» nur, wenn das laufende Semester nach `assessmentBis` liegt.
- «Note eintragen» bzw. Zahnrad öffnet das Feld in der Zeile (`?modul=<id>`, geht ohne JavaScript). Die Action schreibt **nur** `note`. Leeren ist erlaubt.
- Nachgetragene Module lassen sich ganz bearbeiten und mit Rückfrage löschen.

**Nachtragen `/noten/nachtragen`**
- Eigene Seite statt Overlay, damit es ohne JavaScript geht. Aussehen wie M21.
- Semester, «Assessment bis und mit», danach Zeilen mit Modul, ECTS, Note. Mit JavaScript «+ Weiteres Modul» und laufende Zusammenfassung, ohne JavaScript acht feste Zeilen. Ganz leere Zeilen werden ignoriert, halb leere zeigen den Fehler im Feld.
- Alles oder nichts: Bei einem Fehler wird keine Zeile gespeichert, Eingaben bleiben. Höchstens 20 Zeilen.

**Dashboard:** Karte «Notenschnitt» zeigt den Gesamtschnitt und verlinkt auf `/noten`. Ohne Note bleibt «–» mit «Note eintragen».

**Nicht dabei:** Wunschnote, Berechnung aus Terminen, Pass/Fail-Module, Diagramme, Import des Notenausweises.

## Auftrag
Branch `feat/noten`. Plan im Plan-Modus und auf Freigabe warten. Tests zuerst, Browser (Desktop, 375 px, Tastatur, ohne JavaScript), `pr-reviewer`, PR. Kein Merge ohne «merge #Nr». In 10i den Vorgänger auf 10k anpassen.

## Akzeptanzkriterien
- [ ] Beispiel aus dem Mockup stimmt: HS25 4.80, FS26 4.60, HS26 4.38, gesamt 4.65 bei 72 ECTS
- [ ] 3.5 bei 6 ECTS gibt 3.0 Minuscredits; eine 5.5 daneben ändert daran nichts
- [ ] Nach dem Assessment beginnt der Zähler wieder bei 0
- [ ] Nachgetragene Module erscheinen nur auf der Noten-Seite und im Gesamtschnitt
- [ ] Note 6.1, 0.9 oder Text lehnt auch der Server ab; fremde Modul-ID ändert nichts
- [ ] Leerer Zustand ohne Noten ist verständlich
- [ ] 375 px, Tastatur, ohne JavaScript
- [ ] README 4.1 nach Schema, US-31 und Notenpunkte in den Anforderungen, Entscheid, Quelle, Screenshots nur mit Demo-Daten, KI-Log

## Modell und Werkzeuge
- **Plan und Review:** Opus · **Umsetzung:** Sonnet

## Ergebnis & eigene Anpassungen
Ausgeführt am 24.12.2026 (#105). Plan mit Opus 5.6, Umsetzung mit Sonnet 5.6 (D29), Review mit `pr-reviewer` (Opus). Mockup M20/M21 am 23.12. von Matteo geprüft, keine Änderungen.

- Ergänzungen zum Rezept (vor der Umsetzung freigegeben, D56): «Assessment bis» auch auf `/noten`; nachgetragene Module auf `/noten/[id]`; Kennzahl «Semester» = neustes mit Note; gleicher Name im selben Semester abgelehnt; Seed-Skript mit Demo-Noten.
- Review: drei Fehler behoben (Fehler rutschte beim Entfernen einer Zeile, Balken über der Grenze nicht rot, Note eines nachgetragenen Moduls liess sich leeren), dazu kleine Verbesserungen.
- Abnahme (24.12., Matteo): `scripts/pruefe-db.js` gegen Atlas ohne Fehler; auf der Deploy-Preview von PR #112 nachtragen, Note eintragen, Dashboard und Modulliste OK.
- Offen: Doppelzählung #110; US-32 «Summe gesamt» nicht gezeigt.
