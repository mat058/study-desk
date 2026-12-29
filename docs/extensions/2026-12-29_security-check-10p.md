# Security-Check 10p: Kalender-Abo und Minuscredit-Grenzen (29.12.2026)

Command `/security-check`, ausgeführt als eigener Agent mit **Opus 5.6**, nur lesend, auf dem Diff
von `feat/kalender-abo` vor den Korrekturen. Zusammenfassung des Berichts und was daraus wurde.

**Kritisch:** keine Funde. `npm audit`: 0 Schwachstellen.

| Nr. | Schwere | Fund | Ergebnis |
|---|---|---|---|
| 1 | 🟡 | Ein Termin mit Jahr `0999` oder `9999` liess `baueIcs` abstürzen: das ganze Abo gab Fehler 500, im Demo-Konto von jedem auslösbar | Behoben: `istEchtesDatum` erlaubt nur 2000–2099, `baueIcs` lässt auch schon gespeicherte solche Termine weg (Tests) |
| 2 | 🟢 | Ein Passwortwechsel lässt den Abo-Link gültig | Hinweis auf der Passwort-Karte; der Link bleibt, sonst bräche das Abo still ab |
| 3 | 🟢 | Keine Begrenzung der Abrufe; die Route lädt auch Notizen und Noten (gibt sie nicht aus) | Offen, für den Prototyp vertretbar (#66) |
| 4 | 🟢 | Suchmaschinen nicht ausgeschlossen | Behoben: `x-robots-tag: noindex` |
| 5 | 🟢 | `getUserById` lieferte neu auch `icsToken` | Behoben: Feld in der Abfrage ausgeschlossen (Test) |

**Geprüft und in Ordnung:** kein Zugriff auf fremde Daten, keine NoSQL-Injection über den Token, keine
Kalender-Injection über Titel oder Ort, kein Token in Logs, Dateiname oder Referer, gleiche 404 für
jeden ungültigen Token, CSRF-Schutz aktiv, eindeutiger `sparse`-Index, Token verschwindet mit dem
Konto, Grenzen serverseitig geprüft und im Demo-Konto gesperrt, kein `{@html}`.

**Nicht geprüft:** Historie auf Secrets (der Projekt-Hook blockierte den Befehl, er wurde nicht
umgangen), ob Netlify Pfade und damit den Token in Zugriffslogs speichert, Header und Index gegen
Netlify bzw. Atlas.
