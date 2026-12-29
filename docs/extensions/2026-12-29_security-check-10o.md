# Security-Check 10o «Einstellungen» (#118)

**Datum:** 29.12.2026 · **Modell:** Opus 5.6 · **Ablauf:** `/security-check` als eigener Agent, nur lesend (nicht im Plan-Modus der Hauptsession) · **Stand:** `d9a6be8`

## Befunde und Umsetzung

Kein kritischer Fund. Fremde Konten waren nicht erreichbar, die Demo-Sperre liess sich nicht umgehen. Die mittleren Befunde sind aus dem Code hergeleitete Zeitfenster, nicht live nachgestellt.

| Nr. | Schwere | Befund | Umsetzung (Sonnet 5.6) |
|---|---|---|---|
| 1 | 🟡 | Eine Session mit dem alten Passwort konnte den Wechsel überleben (gleichzeitiger Login oder Abbruch zwischen Speichern und Abmelden) | `passwortVersion` am Konto und in der Session; `ladeUser` lehnt ältere ab |
| 2 | 🟡 | Zwei gleichzeitige Wechsel: Der letzte gewann ohne erneute Prüfung | Der Hash wird nur ersetzt, wenn noch der geprüfte alte dort steht, sonst Meldung |
| 3 | 🟡 | Nach dem Löschen konnten Daten eines gleichzeitig offenen Tabs übrig bleiben | Zuerst Sessions, dann Daten, dann nochmals alles, zuletzt der User |
| 4 | 🟢 | Die aktuelle Session-ID blieb nach dem Wechsel gleich | Neue ID nach dem Wechsel |
| 5 | 🟢 | Diese Abläufe waren nicht getestet | Tests in `session.test.js`, `db.test.js`, `einstellungen-actions.test.js`, `konto-loeschen.test.js` |

**Restfenster:** Ohne Transaktion kann eine sehr langsame Anfrage auch nach dem zweiten Durchgang noch schreiben (D59).

## Geprüft und ohne Befund

Alle drei Actions nehmen ID und E-Mail nur aus der Session · Demo-Sperre auf dem Server, vor dem Lesen des Formulars · Passwörter nie in Antworten oder Logs · CSRF-Schutz von SvelteKit aktiv (im Dev-Modus aus, darum auf der Preview prüfen) · Eingaben und Ausgabe · Cookie und Header · `npm audit` ohne Befund.

## Nicht geprüft

Ob die Datei mit den Zugangsdaten je in der Git-Historie war: Der Schutz-Hook hat den Befehl gesperrt. Prüft Matteo selbst.
