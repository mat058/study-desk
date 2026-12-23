# Security-Check: PDF-Import (10f, #41)

`/security-check` vom 23.12.2026, Claude Opus 5.6, Bereich Upload, API-Schlüssel und Limit. Der Check selbst änderte nichts; der behobene Punkt stammt aus dem Review. Text statt Screenshot, wie bei den Reviewer-Berichten.

**Ergebnis:** 🔴 keine · 🟡 2 (einer behoben) · 🟢 5

| Schwere | Fund | Risiko | Vorschlag |
|---|---|---|---|
| 🟡 behoben | Geprüft wurde die erste **gültige** Datei, verarbeitet aber die erste der ganzen Liste. Eine manipulierte Anfrage konnte so eine ungeprüfte Datei an die KI schicken oder einen Fehler 500 auslösen (`pruefePdf` und Action `lesen`) | Upload-Prüfung und Grössengrenze umgehbar | `pruefePdf` gibt die geprüfte Datei zurück, nur diese wird verwendet; Test ergänzt. **Diesen Punkt fand der `pr-reviewer`, der Security-Check hatte ihn übersehen** |
| 🟡 | Registrieren ist offen und ohne Begrenzung. Mit 15 Konten lassen sich die 300 Importe des Monats aufbrauchen (`src/lib/import.js`, `LIMIT_MONAT`) | Der Import fällt für alle bis zum Monatsende aus. Das Geld ist geschützt (höchstens rund $4.20 pro Monat, dazu das Ausgabenlimit in der Claude Console) | Für den Prototyp annehmen; Rate-Limit für Login und Registrieren zusammen lösen (#55) |
| 🟢 | «Zu lang» und Fehler der API zählen nicht zum Limit (`src/lib/server/ki-import.js`) | Jemand kann beliebig oft Zählanfragen auslösen; sie sind gratis, belasten aber die Funktion | Annehmen |
| 🟢 | Ein PDF kann Anweisungen an die KI enthalten | Schlimmstenfalls falsche Zeilen in der eigenen Vorschau: feste Felder, keine Werkzeuge, Prüfung durch den Menschen | Kein Handlungsbedarf |
| 🟢 | Das Ausgabenlimit steht auf $50, der schlimmste Fall liegt bei rund $4.20 | Bei einem gestohlenen Schlüssel wäre der Schaden grösser als nötig | Limit auf $5 bis $10 senken (Matteo, Claude Console) |
| 🟢 | `npm audit`: `mongodb` 6.7.0 bis 7.8.x, mittlere Schwere (GHSA-c5cf-gf4q-92vj) | Betrifft die Anmeldung mit OIDC, die StudyDesk nicht benutzt | `npm audit fix` in einem eigenen PR |
| 🟢 | Die CSRF-Prüfung ist im Dev-Modus aus | Nur lokal | Kein Handlungsbedarf |

## Geprüft

1. **Secrets:** Kein Schlüssel im Code. Der Name des Schlüssels und das SDK kommen im Browser-Bundle nicht vor. Der Browser erfährt nur ja oder nein (`verfuegbar`). Das Log enthält Dauer, Tokens und Fehlerart, nie Inhalte. **Nicht geprüft:** ob die Umgebungsdatei je in der Git-Historie war, weil der Hook jeden Befehl mit ihrem Namen sperrt.
2. **Passwörter und Login:** nicht verändert.
3. **Zugriffsrechte:** `hooks.server.js` schützt alle Seiten und Actions unter `(app)`; ohne Login folgt 303 auf `/login`. `load` und beide Actions holen das Modul mit `userId`; unbekannte und ungültige IDs ergeben 404 (im Browser geprüft).
4. **Eingaben:** Datei mit Endung, MIME-Typ, `%PDF-`, Grösse und Anzahl geprüft, bevor gezählt oder gesendet wird. Alle Zeilen laufen durch `pruefeAbgabe`, höchstens 60. In die Datenbank gehen nur Texte.
5. **Ausgabe:** Kein `{@html}` im Projekt.
6. **CSRF:** Nicht abgeschaltet. Live-App mit fremder Herkunft: 403.
7. **Fehler:** Nur eigene Meldungen, nie der Text der API.
8. **Limit unter Last:** 13 gleichzeitige Anfragen bei 10 freien Importen: 10 gelesen, 3 abgelehnt (429), genau 10 Aufrufe im Log.
