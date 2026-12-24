# Review `pr-reviewer` (Opus) zu 10l «Wöchentliche Übungen» (#108, D55)

24.12.2026, Stand `a5bd921`. Zusammenfassung des Berichts und was damit geschah.

## Urteil
«Erst nachbessern»: gesperrte Dateien unverändert, User-Filter und Validierung in Ordnung, ein Fehler im Ablauf vor dem PR beheben. Die App hat der Reviewer nicht selbst bedient.

| Befund | Umgang |
|---|---|
| M1: Eine noch fällige Übung blieb nach dem Verschieben still abgewählt (Sonntag vergangen, Dienstag danach nicht) | behoben (`haekchenNachFrist`), Test ergänzt. Abweichung vom Plan «die Leiste ändert nie ein Häkchen», von Matteo entschieden; von Hand gesetzte Häkchen bleiben |
| S1: Eine halb getippte Uhrzeit in der Leiste wurde still zu 23:59 | behoben: Senden hält an, Fehler beim Feld. Dabei gefunden: Auf «Neues Modul» blieb danach der Speichern-Knopf gesperrt, behoben |
| S2: «Vielleicht vorhanden» hing von der Reihenfolge der Zeilen ab | behoben (chronologisch zugeordnet), Test ergänzt |
| S3: Doku (Issue-Nummer, Akzeptanzkriterien, Status, dieser Bericht) | nachgeführt |
| S4: Der Gruppenkopf sagt nicht, warum eine Übung abgewählt ist | offen gelassen; aufgeklappt steht es bei der Zeile |
| S5: Die Leiste schreibt über `querySelector` und ein `input`-Event in die Felder | bewusst so: Sonst müssten `TerminFelder` und `Feld` umgebaut werden |
| Ohne JavaScript zeigt das Termin-Formular bei Übungen weiter «Ergebnis» | bekannte Grenze (D55), dort lässt sich der Typ wechseln |

Im Browser danach geprüft (Headless-Chrome, fiktives PDF): halbe Uhrzeit hält das Speichern an; Häkchen folgt dem Datum, ein von Hand gesetztes bleibt (dafür Browser-Uhr auf den 8.3.2027 gestellt).
