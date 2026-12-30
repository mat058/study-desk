# 11 – Getestete Version einfrieren

**Datum:** 2026-12-29, neu gefasst 2026-12-30 · **Phase:** Validate · **Issue:** #14

> Die erste Fassung (eigenes Netlify-Projekt, Tag auf `db200d1`) ist überholt. Tag `usability-test-2027-01-03` und Branch `test/usability-2027-01-03` bleiben stehen und werden nicht verschoben; getestet wird der Stand nach 10r, 10s und 10t.

## Ziel
Der Usability-Test vom 3. Januar 2027 läuft auf einer Version, die sich nicht mehr ändert: eigener Git-Tag, eigene feste Adresse, eigene Datenbank. Die Aufgabenstellung verlangt, dass die getestete Version separat deployt und getaggt ist.

## Kontext
- Start erst, wenn PR #133 (10t) und Matteos letzte Fixes gemergt sind. Stand = `origin/main` in diesem Moment. **Kein App-Code wird geändert.**
- Entscheid Matteo (29.12., D62): **kein eigenes Netlify-Projekt**, sondern ein Branch-Deploy im bestehenden Projekt `study-desk-mr`, veröffentlicht am Samstag, 2. Januar.
- Tag: `usability-test-2027-01-03-v2` · Branch: `test-usability-v2` (ohne Schrägstrich, damit die Adresse eindeutig ist)
- Erwartete Adresse: `https://test-usability-v2--study-desk-mr.netlify.app`
- Datenbank `studydesk-test` (D30) im selben Atlas-Cluster, gewählt über `DB_NAME`. Collections und Indizes legt `db.js` beim ersten Zugriff selbst an.
- **Reihenfolge ist wichtig:** Netlify übernimmt geänderte Umgebungsvariablen erst mit einem neuen Deploy. Darum stellt Matteo zuerst Netlify ein, erst danach wird der Branch gepusht. Sonst schreibt die Test-Adresse in die Live-Datenbank.

## Teil 1: Netlify einstellen (Matteo, im Browser)
1. **Branch-Deploy:** Project configuration → Developer settings → Continuous deployment → Branches and deploy contexts → Configure → «Let me add individual branches» → `test-usability-v2` → Save. Der Branch muss noch nicht existieren.
2. **Datenbank:** Project configuration → Environment variables → `DB_NAME` → Options → Edit → eigener Wert nur für den Branch `test-usability-v2`: `studydesk-test`. **Production und alle anderen Werte nicht ändern**, sonst ist die Live-App leer. `DB_URI` und `ANTHROPIC_API_KEY` müssen auch für Branch-Deploys gelten.
3. **Zugang:** Project configuration → General → Visitor access → Project visibility → Previews auf «Public» (Branch-Deploys zählen als Previews). Production bleibt «Public». Damit sind auch die Deploy-Previews der PRs öffentlich; nach dem Test zurückstellen.
4. **Netlify-Leiste:** Developer settings → Continuous deployment → Collaboration tools → für Branch-Deploys ausgeschaltet lassen.

Menünamen laut Netlify-Doku vom Dezember 2026. Sieht etwas anders aus: nachfragen, nicht raten.

## Teil 2: Einfrieren (Claude Code, erst nach «Netlify ist eingestellt»)
1. `origin/main` holen. Prüfen: CI auf `main` grün, #133 enthalten. Commit-Hash nennen.
2. Annotierter Tag `usability-test-2027-01-03-v2` («Getestete Version, Usability-Test vom 3. Januar 2027») und Branch `test-usability-v2` auf diesem Commit, beides pushen. Der Branch bekommt danach **keine** Commits mehr.
3. Prüfen, dass Tag und Branch auf GitHub auf denselben Commit zeigen und der Branch-Deploy grün ist. Die Adresse aus Netlify bzw. GitHub übernehmen, nicht nur die erwartete.
4. **Datenbank-Trennung zuerst prüfen**, bevor sonst etwas eingegeben wird: auf der Test-Adresse `ap11-test@example.com` registrieren, danach auf der Live-App mit denselben Angaben anmelden. Das muss scheitern. Klappt es, sofort stoppen und Matteo melden: Dann ist `DB_NAME` falsch.
5. Test-Adresse abgemeldet öffnen: lädt ohne Netlify-Anmeldung, keine Leiste. Die Aufgaben A1 bis A10 aus dem Testplan einmal durchklicken, Import mit den zwei PDFs für A2, Dauer notieren. Fehler nur melden, nicht beheben.

## Teil 3: Doku (Branch `docs/ap-11`)
6. Testplan Kap. 1 (Version, Tag, URL, Datenbank) und den Befehl in Kap. 3 mit `DB_NAME=studydesk-test` ausfüllen. Aufgaben, Zielwerte und Protokoll gegen die heutige App prüfen: Landingpage als Start bei A1, anklickbare Dashboard-Blöcke bei A5, «Verpasst», Begründung von A7. Aufgabentexte nur ändern, wenn sie sonst falsch wären, und die Änderung melden (die PDFs sind evtl. schon verschickt).
7. README Projektübersicht und 3.5 «Getestete Version»: neuer Stand mit URL und Tag; der Kurztest vom 16.12. bleibt stehen. D62, Implementierungsplan (AP 11), KI-Log, `ki-einsatz.md` §5, `SCREENSHOTS.md`, `docs/prompts/README.md`. In `CLAUDE.md` die überholten Hinweise zu `8f29615` und zum eigenen Netlify-Projekt entfernen.
8. PR erstellen, **nicht mergen:** Er geht zusammen mit der Auswertung nach dem Test auf `main` (spart einen Production-Deploy).

## Findet sich vor dem Test noch ein Fehler
Nur beheben, wenn er eine Testaufgabe blockiert: Fix über einen PR auf `main`, dann neuer Tag `-v3` und neuer Branch. Bestehende Tags nie verschieben. Alles andere wird notiert und nach dem Test behoben.

## Modell und Werkzeuge
- Sonnet genügt, kein Plan-Modus nötig (nur Git, Prüfung und Doku).
- **Abweichungen:** _keine_

## Akzeptanzkriterien
- [ ] Tag und Branch zeigen auf denselben Commit von `main`, #133 ist enthalten
- [ ] Test-Adresse lädt im privaten Fenster ohne Netlify-Anmeldung und ohne Netlify-Leiste
- [ ] Ein dort registriertes Konto gibt es in der Live-App nicht, und die Live-App zeigt weiterhin ihre Daten
- [ ] PDF-Import funktioniert auf der Test-Adresse, Dauer notiert
- [ ] README und Testplan nennen URL und Tag

## Ergebnis & eigene Anpassungen
_nach der Ausführung_
