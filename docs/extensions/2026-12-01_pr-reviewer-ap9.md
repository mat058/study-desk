# Review `pr-reviewer` – AP 9 (01.12.2026)

- **Was:** Originalbericht des Subagents `pr-reviewer` (`.claude/agents/pr-reviewer.md`, Modell Opus), im autonomen Lauf (D38) von Claude Code (Opus 5.5) auf dem Branch `feat/ci-demo` gestartet (Diff gegen `feat/modul-space`). Nachweis für Kapitel 4.2.2.
- **Ergebnis:** «Vor dem PR noch nachbessern» (Demo-Passwort nicht auf der Kommandozeile).
- **Umgang mit den Befunden:** `docs/prompts/09_ci-demo.md` (Ergebnis & eigene Anpassungen), `docs/decisions.md` D42, Commit «fix: Review-Befunde AP 9».
- Text unverändert aus der Rückmeldung des Subagents übernommen (nur die Einrückung der Rückmeldung entfernt; absolute Pfade des Entwicklungsrechners in der Dateiliste am Ende durch Repo-relative ersetzt, Repo ist öffentlich).

---

## Review AP 9 – CI und Demo-Konto (`feat/ci-demo` gegen `feat/modul-space`, 3 Commits)

### 1. Urteil
**Vor dem PR noch nachbessern, es ist aber nur ein kleiner Punkt.** Es fehlt eine Zeile Doku zum Umgang mit dem Demo-Passwort. Code, CI und Tests sind sauber, sonst ist der Stand bereit für den PR.

Selbst geprüft:
- `npm run lint`: grün.
- `npm test`: 226 von 226 grün, 13 Dateien.
- Build in einem frischen Checkout ohne Umgebungsdatei (`git archive` in den Scratchpad, dann `npm ci`):
  - Mit dem Platzhalter `DB_URI=mongodb://ci-platzhalter.invalid:27017` läuft der Build durch (exit 0).
  - Ohne `DB_URI` bricht er ab (exit 1, «DB_URI – Value is missing»). Die Aussage im Rezept und in D42 stimmt also.
- Action-Versionen über `gh api` geprüft: `actions/checkout` hat v7 (neuste 7.0.1), `actions/setup-node` hat v7 (neuste 7.1.0). Beide Tags gibt es.
- Skripte mit DB-Zugriff habe ich nicht ausgeführt.

### 2. Muss behoben werden
1. **`scripts/README.md:22` und `scripts/seed.js:7`, `:35`:** Der dokumentierte Aufruf `DEMO_PASSWORT='…' node --env-file=.env scripts/seed.js --demo` schreibt das Demo-Passwort im Klartext in `~/.zsh_history`. Das widerspricht dem Akzeptanzkriterium von #38 («Zugangsdaten nur in `.env`»).
   - Einfachere Lösung: `DEMO_PASSWORT=` in `.env` eintragen. `--env-file=.env` lädt es ohnehin, und der Aufruf wird zu `node --env-file=.env scripts/seed.js --demo`.
   - Dazu `DEMO_PASSWORT=` (ohne Wert) in `.env.example` aufnehmen. Laut `git grep` steht es dort noch nicht.
   - Den Hinweis in README 3.4.2 (Zeile 230) und in D42 entsprechend anpassen.

### 3. Sollte verbessert werden
1. **Issues nicht schliessen:** #38 ist erst erfüllt, wenn das Konto angelegt ist und README «Testzugänge» ausgefüllt ist (Zeile 12 ist noch Platzhalter). #49 ist erst erfüllt mit dem Screenshot des grünen Laufs (und `svelte-check` bleibt offen). In der PR-Beschreibung darum «Teil von #38, #49» schreiben, kein «Closes».
2. **PR-Nummer vorweggenommen:** `README.md:241` («#62–#65») und `docs/04-prototype/implementierungsplan.md:146` («#61 → #65») setzen voraus, dass dieser PR die Nummer #65 bekommt. Offen sind im Moment #61–#64. Issues und PRs teilen sich die Nummern; wird vorher ein Issue angelegt, stimmt die Angabe nicht mehr. Nach `gh pr create` prüfen und nachführen.
3. **`README.md:310–314` (4.2.4 Nachweise):** Der eingebettete Login-Screenshot belegt das Deployment, nicht die CI. Bis zu Matteos Actions-Screenshot hat 4.2.4 keinen eigenen Nachweis. Es würde helfen, schon jetzt den Link zum Actions-Tab oder zum CI-Lauf dieses PR einzutragen (`https://github.com/mat058/study-desk/actions`).
4. **`scripts/seed-daten.js:141`:** Matteo könnte `return fehler.name ?? fehler.email ?? fehler.passwort ?? null;` schwer erklären. Name und E-Mail sind feste Konstanten, und diese Fälle deckt der Test schon ab. Einfacher wäre:
   ```js
   if (fehler.passwort) return fehler.passwort;
   return null;
   ```
   Den Test für gültigen Namen und gültige E-Mail dann direkt mit `pruefeRegistrierung(...).ok` schreiben. Das passt zur Lehre aus AP 7 (`??=` durch `if` ersetzt).

### Kann (optional)
- `scripts/seed.js:166`: `ohneGeheimnisse` entfernt nur `DB_URI`. Zur Absicherung könnte `scripts/hilfen.js:21–25` auch `process.env.DEMO_PASSWORT` ersetzen. Ein echtes Leck sehe ich heute nicht: Die Texte aus `pruefeRegistrierung` sind fest, und Fehler von scrypt enthalten das Passwort nicht.
- `.github/workflows/ci.yml`: `timeout-minutes: 10` und `concurrency` (ältere Läufe desselben PR abbrechen) würden Minuten sparen. Für den Prototyp nicht nötig.
- `README.md:234`: Der Testsatz ist inzwischen ein Absatz von etwa 1500 Zeichen in einer Klammer. Bei Gelegenheit als Liste pro AP aufteilen.

### Positiv
- `ci.yml`:
  - `permissions: contents: read`, keine Secrets.
  - Platzhalter-Domain `.invalid` mit kurzer Begründung im Kommentar.
  - Matrix mit Node 22 (aus `engines`) und 24 (aus `.nvmrc`) ist plausibel.
  - `pull_request` ohne Branch-Filter: Die CI läuft auch auf den gestapelten PRs.
- `seed.js` (`demoKonto`, Zeilen 38–64):
  - Ein bestehendes Konto bleibt unverändert, ohne dass `DEMO_PASSWORT` gesetzt sein muss.
  - `createUser` liefert bei einer Race Condition `null` (Unique-Index), das ist abgefangen.
  - Gespeichert wird nur der Hash über `hashePasswort`.
  - Das Passwort wird nirgends ausgegeben. Die Fehlermeldung in Zeile 48 zeigt nur den Regeltext.
  - E-Mail zusammen mit `--demo` wird abgelehnt (Zeile 127).
- Dieselben Passwortregeln wie bei der Registrierung, ohne Trimmen (`validierung.js:24`). Was geprüft wird, ist also genau das, was gehasht wird.
- Die Doku ist vollständig nachgeführt: D42 nach Schema, ai-log, ki-einsatz §5, Plan §7, SCREENSHOTS.md mit offenen Punkten für Matteo, CLAUDE.md-Status, README 4.2.4 nach dem Schema von Kap. 4.

### 4. Akzeptanzkriterien

| Kriterium (Rezept 09 / #49 / #38 / Plan §7) | Status | Beleg |
|---|---|---|
| `ci.yml` bei PR und Push auf `main` mit Lint, Tests und Build, ohne echte Zugangsdaten | erfüllt | `.github/workflows/ci.yml:8-11, 37-48`; Build mit Platzhalter lokal nachgestellt |
| `svelte-check` in der CI, wenn sauber, sonst offen und begründet | erfüllt | D42, README 4.2.4; #49 bleibt offen. Die Zahl 408 habe ich nicht nachgemessen |
| `--demo` legt das Konto mit Modulen und Abgaben an, ohne Duplikate, ohne Passwort oder `DB_URI` in der Ausgabe | im Code erfüllt, aber nicht ausgeführt | `seed.js:38-64, 137-158`. Duplikate verhindert dieselbe Logik wie beim normalen Seed. Mehrfachlauf prüft Matteo |
| Passwort nur aus `DEMO_PASSWORT`, gleiche Regeln wie die Registrierung | erfüllt | `seed-daten.js:133-142`, 2 Tests in `seed-daten.test.js:55-66` |
| #38: «Zugangsdaten nur in `.env`» | nicht erfüllt | Doku verlangt die Variable auf der Kommandozeile (Muss 1) |
| README «Testzugänge» mit Platzhalter, ohne Passwort | erfüllt | `README.md:12` |
| Kap. 4.2.x ergänzt | erfüllt | `README.md:310-315` |
| Deploy-Preview geprüft oder begründet | erfüllt | `README.md:241`, Screenshot `2026-12-01_ap9_produktion-login.jpg` |
| Prettier und Tests grün | erfüllt | 226/226, «All matched files use Prettier code style» |
| `pr-reviewer`-Bericht in `docs/extensions/` | offen | Dieser Bericht; die Datei `2026-12-01_pr-reviewer-ap9.md` gibt es noch nicht |
| Plan §7: «Demo-Login funktioniert online; CI grün» | nicht prüfbar | Braucht Matteos Seed-Lauf und den ersten Actions-Lauf |
| Screenshot des grünen CI-Laufs (#49) | offen | `docs/SCREENSHOTS.md`, Aufgabe für Matteo |
| Doku (decisions, ai-log, ki-einsatz, Plan, SCREENSHOTS, CLAUDE.md) | erfüllt | Siehe Diff |

### 5. Drei Fragen an Matteo
1. Der Build in der CI bekommt nur `mongodb://ci-platzhalter.invalid:27017`. Warum genügt das, und was würde passieren, wenn eine Seite schon beim Build (Prerendering) Daten aus `db.js` laden würde?
2. Du führst `seed.js --demo` zweimal aus, beim zweiten Mal mit einem anderen `DEMO_PASSWORT`. Mit welchem Passwort meldest du dich danach an, und in welchen Zeilen von `seed.js` steht das?
3. Warum steht das Demo-Passwort weder im README noch im Workflow noch auf der Kommandozeile, und wo würde es landen, wenn du `DEMO_PASSWORT='…' node …` direkt im Terminal tippst?

Relevante Dateien:
- `.github/workflows/ci.yml`
- `scripts/seed.js`
- `scripts/seed-daten.js`
- `scripts/seed-daten.test.js`
- `scripts/README.md`
- `scripts/hilfen.js`
- `README.md`
- `docs/04-prototype/implementierungsplan.md`
- `docs/SCREENSHOTS.md`
