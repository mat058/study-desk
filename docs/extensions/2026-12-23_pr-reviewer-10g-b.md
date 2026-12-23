# Review `pr-reviewer` (Opus) und Security-Check zu 10g Teil B «Modul aus PDFs» (#41, D54)

23.12.2026, Stand `eee5dca`. Zusammenfassung der beiden Berichte und was damit geschah.

## Urteil des `pr-reviewer`
«Erst nachbessern»: Struktur, User-Filter, Limit und Rücknahme sauber, drei Punkte im Ablauf vor dem PR beheben. Termin-Details aus 10j C unverändert.

| Befund | Umgang |
|---|---|
| M1: Ein selbst gewähltes Semester wurde beim Lesen vom PDF überschrieben | behoben (`fuelleLeere` mit `vorbelegung`), Test ergänzt |
| M2: Die KI bekam immer das laufende statt des gewählten Semesters | behoben (gewähltes Semester, wenn gültig) |
| M3: Fehlermeldung nach «Speichern» auf dem Handy nicht sichtbar | behoben: Meldung oben, Fokus auf dem ersten Fehler, auch bei «Bearbeiten»; bei 375 px im Browser geprüft |
| M4: Rezept, Testzahl und dieser Bericht fehlten | nachgeführt |
| S1: Erneutes Lesen ersetzt die Terminliste | Hinweis beim Knopf; ob zusammengeführt werden soll, entscheidet Matteo |
| S2: Reihenfolge der PDFs zählt | Hinweis «am besten beide zusammen» |
| S3: «Felder ausgefüllt» stimmte nicht immer | Text angepasst |
| S4: Doppeltes Enter konnte doppelt senden | versteckter Knopf wird mit gesperrt |
| S5: Kommentar zur Tabelle auf dem Handy versprach zu viel | Kommentar angepasst |
| S6, S7: Verweise in Rezept 10k und im Datenmodell-Entwurf | angepasst |

## Security-Check (Subagent mit Opus)
Keine kritischen Funde. Nutzerfilter (IDOR), Mass Assignment, Prüfung der KI-Antwort und der PDFs, Limit, XSS, Secrets und Logs in Ordnung.

| Befund | Umgang |
|---|---|
| Monatslimit lässt sich durch viele Konten aufbrauchen; Fehlversuche sind unbegrenzt | Issue #103 |
| Scheitert auch das Zurücknehmen, überdeckte dieser Fehler den ersten | behoben, Test ergänzt |
| `npm audit`: 1× moderate im `mongodb`-Treiber (OIDC) | bestehendes Issue #95 |
| Präpariertes PDF kann falsche Daten liefern | Restrisiko: gespeichert wird erst nach Durchsicht |
