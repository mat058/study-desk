# 10w – Termine und Leistungsnachweise getrennt

**Datum:** 2026-12-30 · **Phase:** Validate (letzte Änderung vor dem Einfrieren) · **Story:** US-06, US-17, US-31 · **Entscheid:** D68

## Ziel
Im Modul gibt es zwei klare Blöcke: **Termine** sagen, wann etwas ist. **Leistungsnachweise** sagen, was zählt, mit Gewicht und Note.

## Anlass
Matteo beim Test von #135 (30.12., 22:48, Bild `2026-12-30_modul_vorher.png`): Unter «Weitere Leistungsnachweise» standen «Wöchentliche Übungen» nochmals, obwohl die drei Übungen direkt darüber waren. «Projektarbeit (Präsentation und Bericht), 40 %» hatte zwei Termine, die Gewichtung liess sich nicht sauber auf sie verteilen. Ursache: Die App ordnet jedem Nachweis genau einen Termin zu, und Gewicht und Note stehen am Termin. Idee von Matteo: trennen statt zuordnen.

Entwurf: [`2026-12-30_modul_entwurf.png`](../03-decide/mockup-import/2026-12-30_modul_entwurf.png) (Chat, erfundene Daten).

## Was sich nicht ändert
Die Seite «Noten» rechnet nur mit der Endnote pro Modul (`modul.note`, `src/lib/noten.js`), nie mit Noten an Terminen. **Diese Berechnung und die Seite bleiben unverändert.**

## Auftrag
Branch `feat/leistungsnachweise` von `origin/main` (#135 ist gemergt). Issue anlegen.

**A Leistungsnachweise im Modul**
1. Neuer Block «Leistungsnachweise» unter «Termine» mit **allen** Nachweisen des Moduls: Bezeichnung (darunter Form und Dauer), Bewertung, Gewicht, Note bzw. Ergebnis. Rechts oben «Bearbeiten» zum Modulformular. Ohne Nachweise: kurzer Text mit demselben Link.
2. Note direkt in der Zeile eintragen, gleich gebaut wie auf der Seite «Noten» (Link «Note eintragen», dann Feld und «Speichern», geht ohne JavaScript). Gleiche Prüfung wie bei der Modulnote (1 bis 6). Leeren löscht die Note. Bei Pass/Fail statt der Note eine Auswahl: noch offen, bestanden, nicht bestanden.
3. Unten eine Zeile **«Vorläufige Note»** (Wort von Matteo gewünscht, nicht «Stand bisher»): gewichteter Schnitt der Nachweise mit Note **und** Gewicht über 0, dazu «aus 60 % der Gewichtung». Reine Funktion mit Tests. Ohne solche Nachweise keine Zeile. Es ist nur eine Anzeige: Die Endnote trägt man weiterhin unter «Noten» ein, ausser man übernimmt sie mit dem Knopf unten.
   - **Berechnete Note** (Matteo, nachgereicht): Haben alle Nachweise mit Bewertung «Note» und Gewicht über 0 eine Note und ergeben ihre Gewichte zusammen 100 %, heisst die Zeile «Berechnete Note». Daneben «Als Modulnote übernehmen»: speichert den Wert, auf zwei Stellen gerundet, als `modul.note` über `setzeModulNote`, mit Meldung und Link zu «Noten».
   - Gibt es schon eine andere Modulnote, nennt der Knopf beide («Modulnote 5.0 durch 5.2 ersetzen»). Stimmen sie überein, steht nur «Als Modulnote eingetragen». **Nie automatisch.** Geht ohne JavaScript, mit Tests.
4. Speichern: `note` und `bestanden` im jeweiligen Eintrag von `modul.leistungsnachweise`. Die Action prüft Modul und User und gleicht Position **und** Bezeichnung ab; passt es nicht mehr, Meldung statt falscher Zeile.
5. **Wichtig:** `leseLeistungsnachweise` baut die Liste bei «Modul bearbeiten» neu auf. Die eingetragenen Noten dürfen dabei nicht verloren gehen, auch nicht beim Umbenennen, Entfernen oder Hinzufügen einer Zeile. Wechselt die Bewertung, fällt die nicht mehr passende Angabe weg. Tests dazu.

**B Termine**
6. Bei Terminen bleibt die Auswahl «Bewertung» (Keine, Note, Pass/Fail), unter dem Titel steht nur noch «Note» oder «Pass/Fail». **Gewichtung, Note und Ergebnis verschwinden** aus Formular, Details und Import-Vorschau.
7. Alte Werte an Terminen **nicht löschen und nicht umrechnen**. Beim Speichern eines Termins bleiben sie erhalten. Hat ein Termin noch solche Werte, zeigen die Details sie nur zum Lesen («Früher eingetragen: 20 % · Note 5.0»).
8. Import: Antwort-Schema und Anweisung der KI bleiben gleich. Erkennt sie an einem Termin eine Gewichtung, kommt sie als Text in den Hinweis («Im PDF: Gewichtung 20 %»), damit nichts verloren geht. Das Zeichen «· 50 %» in der Zeile fällt weg.
9. `ordneNachweise`, `NachweisListe.svelte` und die Vorbelegung über `?titel=` entfallen samt Tests (hebt diesen Teil von D63 auf). Weniger Code, keine unsichere Zuordnung mehr.

**C Darstellung**
10. Die Übungen stehen als aufklappbare Gruppe in derselben Karte wie die anderen Termine, mit gleichen Spaltenbreiten. Heute sind Typ, Datum, Prio und Status versetzt. Auf dem Handy bleibt die Darstellung wie heute.

**D Dashboard: «Nächste Termine» nie unnötig leer** (Wunsch Matteo, 22:59)

- Heute zeigt der Block die Termine der nächsten 14 Tage, sonst «Keine Termine in den nächsten 2 Wochen.» Neu: Liegt in den 14 Tagen nichts, zeigt er die **nächsten fünf** kommenden Termine, egal wie weit weg (`naechsteAbgaben` in `src/lib/dashboard.js`, auf Basis von `kommendeAbgaben`). Gibt es in den 14 Tagen mindestens einen, bleibt alles wie heute.
- Gibt es gar keine kommenden Termine, steht «Keine kommenden Termine.» Überfälliges und Termine ohne Datum gehören weiterhin nicht in den Block. Tests: keiner, einer und mehr als fünf ausserhalb der 14 Tage, einer innerhalb.

**E Daten, Tests, Doku**
11. Seed-Daten: Zwei bis drei Module bekommen Leistungsnachweise, eines davon mit einer Note, damit Demo-Konto und Testkonten den Block gefüllt zeigen. **Aufgaben und Lösungen A5 bis A10 im Testplan dürfen sich dadurch nicht ändern** (Schnitt 4.66, Minuscredits 3).
12. `scripts/pruefe-db.js`: Note an einem Nachweis speichern, lesen, Modul bearbeiten, Note noch da. Matteo führt es aus.
13. Browser: 390, 1100, 1440 px, Tastatur, ohne JavaScript.
14. D68 (Alternativen: Zuordnung verbessern; Verknüpfung speichern; trennen), README (Vorher, Entwurf, Ergebnis), Stories, Testplan (A9: Verwechslung von Nachweis-Note und Modulnote beobachten), KI-Log, `docs/prompts/README.md`, `SCREENSHOTS.md`, `sources.md` (Entwurf mit Claude erstellt).

## Nicht in diesem Paket
- Verknüpfung zwischen Termin und Leistungsnachweis, Wunschnote
- **Automatische** Übernahme als Modulnote: nur auf Knopfdruck und nur, wenn die Note vollständig berechnet ist (A). Die Berechnung auf der Seite «Noten» bleibt unverändert

## Modell und Werkzeuge
- Plan-Modus mit Opus, Umsetzung Sonnet. `pr-reviewer` vor dem PR.
- **Reihenfolge:** D zuerst (klein, eigener Commit), dann A, B und C. Nach A und B je committen.
- **Notbremse:** Ist der PR bis Freitag, 1. Januar, abends nicht fertig und von Matteo geprüft, wird er nicht gemergt. Dann friert `main` mit #135 ein.
- **Abweichungen:** Exploration mit Opus, Plantext schon mit Sonnet (Modellwechsel im Plan-Modus). Feste Spaltenbreiten erst ab 1100 px; darunter hat jede Tabelle eigene Spalten.

## Akzeptanzkriterien
- [x] Mit den A2-PDFs: drei Nachweise (60 %, 40 %, Übungen Pass/Fail), jeder genau einmal, unabhängig von den Terminen
- [x] Note 5 bei der Prüfung ergibt «Vorläufige Note 5.0 aus 60 % der Gewichtung», nach dem Bearbeiten des Moduls ist sie noch da
- [x] Sind alle Noten eingetragen und die Gewichte 100 %, übernimmt erst der Knopf die Modulnote
- [x] Seite «Noten» zeigt ohne Knopfdruck dieselben Zahlen wie vorher
- [x] Dashboard ohne Termin in den nächsten 14 Tagen zeigt die nächsten fünf
- [x] Kein bestehender Termin verliert Daten
- [ ] `pruefe-db.js` ohne Fehler (Matteo)

## Ergebnis & eigene Anpassungen
Umgesetzt am 30.12. wie oben, mit den zwei Nachträgen von Matteo (Dashboard, «Berechnete Note»). Geprüft mit Unit-Tests und Headless-Chrome; der Import mit den erfundenen A2-PDFs ergab drei Nachweise je einmal. Im Browser fiel auf, dass die Tabellen bei 768 px unlesbar waren; behoben. Offen bei Matteo: `pruefe-db.js`, Test auf der Preview, Demo-Konto neu einfüllen.
