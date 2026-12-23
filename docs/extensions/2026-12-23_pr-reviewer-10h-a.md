# Review 10h Teil A (`pr-reviewer`, Opus, 23.12.2026)

Zusammenfassung des Berichts und was daraus wurde. Geprüft wurde `git diff main...HEAD` vor dem Pull Request. Urteil des Reviewers: «erst nachbessern» (Lint sauber, 431 Tests grün, Build erfolgreich; Browser nicht selbst geprüft).

| Befund | Inhalt | Umgang |
|---|---|---|
| M1 | Zwei Termine mit gleichem Titel im selben Monat wurden als «Doppelt» abgewählt, ohne Woche im Titel | Behoben: nur bei genauem Datum; zwei Tests |
| M2 | Fehler beim Datum blieb nach dem Wechsel auf «Noch offen» oder «Nur Monat» sichtbar | Behoben, im Browser geprüft |
| M3 | README beschrieb an vier Stellen den Stand vor D49 | Behoben |
| M4 | Messprotokoll nannte Gewichtungen aus einem ZHAW-PDF | Aus dem neuen Abschnitt entfernt (in der Branch-Historie noch vorhanden) |
| S1 | Spalte «Bearbeiten» im Screenshot abgeschnitten (waagrecht scrollbar bei 1024 px) | Bild bei 1280 px neu aufgenommen, dort passt die Tabelle |
| S2 | Herkunft von «Zwischenstand vorstellen» | Von Hand erfasster Testtermin, nicht aus einem PDF |
| S3 | Leer gelassenes Datum galt als offener Termin und wurde als Duplikat abgewählt | Behoben, mit Test |
| S4 | Link auf das Vorher-Bild fehlte | Ergänzt |
| S5 | Ungenutzte Prop `oninput` | Entfernt |
| S6 | Hinweis «Uhrzeit offen» folgte dem Leeren des Feldes nicht | Wird jetzt aus Typ, Art und Uhrzeit berechnet |
| S7 | Wortlaut US-09, Höhe des `summary` auf dem Handy | Behoben |
| S8 | `jahrOptionen` schwer erklärbar | Als `for`-Schleife geschrieben |

Offene Fragen des Reviewers zum Verstehen (für die Erklärbarkeit):
1. Warum liefert `new Date(Date.UTC(jahr, monat, 0))` in `fristDatum` den letzten Tag des Monats?
2. Warum sperrt `TerminFelder` die nicht gewählten Felder mit `disabled`, statt sie nur zu verstecken?
3. Warum wird eine leere Uhrzeit bei einer Übung zu 23:59, bei einer Prüfung aber nicht?
