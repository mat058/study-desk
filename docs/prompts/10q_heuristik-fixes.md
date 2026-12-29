# 10q – Befunde der heuristischen Evaluation beheben

**Datum:** 2026-12-29 · **Phase:** Validate · **Issue:** #106 (Befunde), #14 folgt danach

## Ziel
Die wichtigen Befunde aus `docs/05-validate/2026-12-29_heuristische-evaluation.md` sind behoben, bevor die Version für den Usability-Test vom 3. Januar eingefroren wird. **Nur Fixes, keine neuen Funktionen.**

## Kontext
- Bericht mit Befunden H1–H16 und vier Bildern liegt uncommittet in `docs/05-validate/`, dieses Rezept in `docs/prompts/`. Beides gehört in den ersten Commit.
- Branch `fix/heuristik` von `origin/docs/status-10p` abzweigen: So kommt PR #124 mit diesem PR auf `main` (spart einen Netlify-Deploy). In #124 vermerken, #124 nicht einzeln mergen.
- Schutz vor Doppelklick gibt es schon in `ModulFormular.svelte`, im Import und beim Passwort.
- Rückweg mit Filtern gibt es schon im Kalender: `KalenderEintrag.svelte` hängt `filterParameter(filter)` an, `abgaben/[id]/+page.server.js` wertet es mit `leseFilter` aus.

## Auftrag (Tests zuerst, je Teil ein Commit)
**A – Fehler**
1. **H1:** Kein POST-Formular lässt sich zweimal abschicken. Eine Lösung an einer Stelle statt in jedem Formular; auch bei Nachtragen, Registrieren und Login. Nach einem Validierungsfehler und nach «Zurück» im Browser (bfcache) muss das Formular wieder gehen. Ohne JavaScript bleibt alles wie heute. Kanban-Ziehen und Status-Auswahl nicht kaputt machen.
2. **H2:** Liste ohne Treffer mit Status «Offen»: Gibt es mit denselben Filtern erledigte Treffer, steht dort «1 erledigter Treffer – anzeigen» bzw. «3 erledigte Treffer – anzeigen». Der Link setzt nur den Status auf «Alle», Suche, Modul und Typ bleiben. Der Hinweis steht **nur** im leeren Zustand, nicht in der Kopfzeile (Entscheid Matteo, D60).
3. **H5:** Uhrzeit ohne Datum ist ein Fehler beim Datum («Bitte ein Datum eingeben oder die Uhrzeit leeren.»), im Import unverändert. Ohne Datum gespeichert: Toast «Termin «X» gespeichert, noch ohne Datum.»
4. **H6:** Liegt das Datum eines neuen, unerledigten Termins in der Vergangenheit: speichern, aber Toast «Termin «X» gespeichert. Das Datum liegt in der Vergangenheit.» Beim Bearbeiten nur, wenn das Datum geändert wurde.

**B – Rückweg**
5. **H3:** Aus Liste und Kanban führen Speichern, Abbrechen und Löschen zurück in dieselbe Ansicht mit denselben Filtern.
6. **H4:** «+ Termin» aus Kanban, Kalender (mit Monat) und gefilterter Liste führt nach Speichern und Abbrechen dorthin zurück. Nur geprüfte Werte aus `leseFilter`, nie eine Adresse aus dem Formular. Der Weg über den Modul-Space bleibt.

**C – Texte und Aussehen**
7. **H7:** «Termin offen» heisst überall sichtbar «Ohne Datum» (Badge, Kalender, Import, Texte); interne Namen bleiben.
8. **H8:** Unterzeile auf «Noten»: «Schnitt nach ECTS gewichtet · Notenpunkte = Note × ECTS».
9. **H10:** Modulkarte «1 überfällig · 3 offen»; vorher klären, ob `offen` die überfälligen schon enthält, nichts doppelt zählen.
10. **H11–H14:** lange Wörter umbrechen (Termine, Dashboard, Modulkarten bei 390 px); `scrollbar-gutter: stable`; «+ Modul» auf gleicher Höhe wie auf den anderen Seiten; Status im `title` des Kalender-Eintrags.

**Nicht umsetzen:** H9 (im Test beobachten), H15, H16.

## Dokumentation
- Bericht Kap. 5: je Befund Entscheid, Commit und bei H1, H2, H7 Vorher/Nachher mit Bild.
- D61 (welche Befunde vor dem Test behoben werden und warum), README 3.5 (kurzer Absatz mit Link auf den Bericht) und 4.2 (heuristische Evaluation als Erweiterung, Schema Kap. 4), `sources.md` (NN/g: Methode und Schweregrade), KI-Log, `ki-einsatz.md` §5, Implementierungsplan, `SCREENSHOTS.md`.
- Testplan vom 29.12.: Testtermin 3. Januar 2027, neue Texte («Ohne Datum»), Hinweis zu H9 bei A7. Prüfen, ob die Aufgaben A3 und A7 noch zu den neuen Meldungen passen.
- `scripts/pruefe-db.js` nur anfassen, falls `db.js` geändert wird.

## Modell und Werkzeuge
- **Plan:** Opus (Plan-Modus, `opusplan`) · **Umsetzung:** Sonnet · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen:** _keine_

## Akzeptanzkriterien
- [ ] Doppelklick auf «Speichern» legt genau einen Termin an, geprüft im Browser mit gedrosseltem Netz
- [ ] Suche nach einem erledigten Termin führt mit einem Klick zum Treffer
- [ ] Bearbeiten aus gefilterter Liste, Kanban und Kalender führt dorthin zurück
- [ ] 390 px und 1440 px, Tastatur und ohne JavaScript geprüft; Tests, Lint und Build grün
- [ ] Ein PR, kein Merge ohne «merge #Nr»

## Ergebnis & eigene Anpassungen
_nach der Ausführung_
