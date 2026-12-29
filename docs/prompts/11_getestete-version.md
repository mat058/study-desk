# 11 – Getestete Version einfrieren

**Datum:** 2026-12-29 · **Phase:** Validate · **Issue:** #14

## Ziel
Der Usability-Test vom 3. Januar 2027 läuft auf einer Version, die sich nicht mehr ändert: eigener Git-Tag, eigene feste Adresse, eigene Datenbank. Die Aufgabenstellung verlangt, dass die getestete Version separat deployt und getaggt ist.

## Kontext
- App-Code ist `main` @ `db200d1` (PR #125). **Kein App-Code wird geändert.**
- Entscheid (Vorschlag Chat, D62): **eigenes Netlify-Projekt** `study-desk-test-mr` statt Branch-Deploy im bestehenden Projekt. Gründe: Die Deploy-Previews sind «Private», und Netlify blendet dort eine Leiste ein (Störung T3 im Kurztest). Ein eigenes Projekt ist öffentlich und hat eigene Umgebungsvariablen. Kosten: ein Production-Deploy (15 Credits).
- Datenbank `studydesk-test` (D30) im selben Atlas-Cluster, gewählt über `DB_NAME`. Collections und Indizes legt `db.js` beim ersten Zugriff selbst an.

## Auftrag
**Teil 1, sofort**
1. Annotierter Tag `usability-test-2027-01-03` auf `db200d1` («Getestete Version, Usability-Test vom 3. Januar 2027») und Branch `test/usability-2027-01-03` auf demselben Commit, beides pushen. Der Branch bekommt danach **keine** Commits mehr.
2. Prüfen, dass Tag und Branch auf GitHub auf `db200d1` zeigen. Dann stoppen und Matteo melden: Er legt das Netlify-Projekt an (Secrets gibt nur er ein).

**Teil 2, wenn Matteo «Testprojekt läuft» meldet**
3. Testplan Kap. 1 (Version, Tag, URL) und den Befehl in Kap. 3 mit `DB_NAME=studydesk-test` ausfüllen.
4. README Projektübersicht und 3.5 «Getestete Version»: neuer Stand mit URL und Tag, der Kurztest vom 16.12. bleibt stehen. Implementierungsplan (AP 11), D62, KI-Log, `ki-einsatz.md` §5, `SCREENSHOTS.md`.
5. Bericht der heuristischen Evaluation, Kap. 5: Ergebnis der Doppelklick-Prüfung auf der Preview eintragen, falls noch offen.
6. Alles auf dem Branch von PR #126 (`docs/status-10q`). **Nicht mergen:** Der PR geht zusammen mit der Auswertung nach dem Test auf `main` (spart einen Deploy).

## Modell und Werkzeuge
- Sonnet genügt, kein Plan-Modus nötig (nur Git und Doku).
- **Abweichungen:** _keine_

## Akzeptanzkriterien
- [ ] Tag und Branch zeigen auf `db200d1`
- [ ] Test-Adresse lädt im privaten Fenster ohne Netlify-Anmeldung und ohne Netlify-Leiste
- [ ] Ein dort registriertes Konto gibt es in der Live-App nicht (getrennte Datenbank)
- [ ] PDF-Import funktioniert auf der Test-Adresse, Dauer notiert
- [ ] README nennt URL und Tag

## Ergebnis & eigene Anpassungen
_nach der Ausführung_
