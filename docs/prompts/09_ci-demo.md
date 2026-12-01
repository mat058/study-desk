# 09 – CI mit GitHub Actions, Demo-Konto, Deployment prüfen (AP 9)

**Datum:** 2026-12-01 · **Phase:** Prototype · **Issue:** #38, #49, #47

## Ziel
Jeder Push und jeder Pull Request wird automatisch geprüft (Lint, Tests, Build). Für die Dozierenden und den Usability-Test gibt es ein Demo-Konto mit Beispieldaten, das Matteo mit einem Befehl anlegt. Die Deploy-Preview des letzten PR ist durchgeklickt und das Ergebnis dokumentiert.

## Kontext (relevante Dateien)
Issues #49 (CI-Workflow, `svelte-check`), #38 (Seed mit Testkonto, README «Testzugänge»), #47 (Prettier ohne Markdown, erledigt in AP 2 – nur prüfen, dass `npm run lint` in der CI läuft); Plan §7 (AP 9), §9; Reminder «CI mit GitHub-Workflow einrichten»; vorhanden: `package.json` (Skripte `lint`, `test`, `build`), `src/env.js` (`DB_URI`, `DB_NAME` über `defineEnvVars`), `scripts/seed.js` + `seed-daten.js` (Module, Abgaben), `src/lib/server/auth.js` (`hashePasswort`), `db.createUser`, Hook-Regel: Skripte mit Zugangsdaten startet nur Matteo.

## Vorentscheide (Chat, 01.12., im Auftrag «autonomer Lauf»)
- **CI:** `.github/workflows/ci.yml` mit Node 22, `npm ci`, `npm run lint`, `npm test`, `npm run build`; läuft bei Pull Requests und bei Push auf `main`. Braucht der Build Umgebungswerte, dann **Dummy-Werte** im Workflow (nie echte). `svelte-check` nur aufnehmen, wenn es sauber durchläuft – sonst #49 offen lassen und begründen.
- **Demo-Konto:** `scripts/seed.js` bekommt `--demo`: legt (falls nicht vorhanden) das Konto «demo@studydesk.example» mit Passwort aus der Umgebungsvariable `DEMO_PASSWORT` an (`hashePasswort` aus `auth.js`), dazu Module und Abgaben. Zugangsdaten stehen später im README (Platzhalter, Matteo trägt das Passwort ein). Ausführen kann nur Matteo.
- **Deployment prüfen:** Preview des letzten PR durchklicken, Ergebnis dokumentieren. «Getestete Version mit Tag» ist **nicht** Teil dieses Laufs.

## Auftrag
Branch: `feat/ci-demo` **von `feat/modul-space`** (gestapelt, D38). Plan zuerst schriftlich, dann umsetzen:

```
Arbeitspaket 9 aus dem Implementierungsplan (#38, #49, #47). Vorentscheide stehen in docs/prompts/09_ci-demo.md – halte dich daran.

1. .github/workflows/ci.yml (Node 22, npm ci, lint, test, build; pull_request + push auf main; Dummy-Umgebungswerte falls der Build sie braucht; kurze Kommentare).
2. svelte-check lokal ausführen: nur in die CI, wenn 0 Fehler; sonst begründen und #49 offen lassen.
3. seed.js --demo: Konto demo@studydesk.example mit DEMO_PASSWORT (Prüfung: vorhanden, mind. 8 Zeichen), Passwort-Hash über auth.js, danach Module und Abgaben wie im normalen Seed; nie das Passwort ausgeben. Reine Hilfslogik testen.
4. README: Abschnitt «Testzugänge» mit Demo-Konto (E-Mail, Passwort-Platzhalter), Badge/Hinweis zur CI, Kapitel 4.2.3/4.2.2 ergänzen.
5. Deployment: Deploy-Preview des letzten PR (falls vorhanden) im Browser durchklicken, Ergebnis dokumentieren; sonst begründen, warum keine Preview existiert.

Erkläre mir danach in einfachen Worten: was die CI bei jedem Push prüft, warum dort keine echten Zugangsdaten stehen dürfen und warum das Demo-Passwort aus einer Umgebungsvariable kommt.
```

## Modell und Werkzeuge
- **Plan:** Opus · **Umsetzung:** laut D29 Sonnet; im autonomen Lauf vom 01.12. Opus für beides (D38) · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen** mit Grund hier notieren: Opus auch für die Umsetzung (D38, autonomer Lauf ohne Modellwechsel)
- **Commands/Skills:** Subagent `pr-reviewer`; Browser-Pane und curl für den Deployment-Check; `npx svelte-check` zum Messen

## Akzeptanzkriterien (#49, #38, #47)
- [x] `ci.yml` läuft bei PR und Push auf `main` mit Lint, Tests, Build; keine echten Zugangsdaten im Workflow
- [x] `svelte-check`: in der CI, wenn sauber – sonst begründet offen (#49)
- [x] `seed.js --demo` legt Demo-Konto (Passwort aus `DEMO_PASSWORT`) mit Modulen und Abgaben an, mehrfach ohne Duplikate; gibt nie das Passwort oder `DB_URI` aus
- [x] README «Testzugänge» mit Platzhalter für das Passwort; Kapitel 4.2.x ergänzt
- [x] Deploy-Preview geprüft oder begründet, warum keine
- [x] Tests grün, Prettier sauber, `pr-reviewer` ohne offene Muss-Punkte, Originalbericht in `docs/extensions/`
- [x] Doku: Entscheid in `docs/decisions.md`, KI-Log, Plan §7, `docs/SCREENSHOTS.md`, `CLAUDE.md`-Status
- [ ] Ich kann erklären, was die CI prüft und warum keine echten Zugangsdaten hineingehören

## Nach der Umsetzung
1. `@agent-pr-reviewer prüfe dieses Arbeitspaket` → Befunde beheben, Originalbericht nach `docs/extensions/`
2. Commits auf `feat/ci-demo`, Pull Request mit Base `feat/modul-space` – **kein Merge**
3. Matteo: `DEMO_PASSWORT` setzen und `seed.js --demo` ausführen; Passwort ins README; erster grüner CI-Lauf als Screenshot

## Ergebnis & eigene Anpassungen
- **CI:** `.github/workflows/ci.yml` mit `npm ci`, Prettier, Vitest und Build, als Matrix Node 22 (Mindestversion) und Node 24 (Netlify); `permissions: contents: read`; Build nur mit dem Platzhalter `DB_URI=mongodb://ci-platzhalter.invalid:27017`. Lokal in einem frischen Checkout ohne Umgebungsdatei geprüft: Ohne `DB_URI` bricht der Build ab, mit dem Platzhalter läuft er durch.
- **`svelte-check`:** 408 Fehler in 53 Dateien (strenger JS-Typcheck: implizites `any`, fehlende `$types`) → nicht in der CI, #49 bleibt offen (D42).
- **Demo-Konto:** `seed.js --demo` mit `pruefeDemoPasswort` (2 Tests); legt `demo@studydesk.example` («Demo Studentin») nur an, wenn es fehlt, Passwort nur aus `DEMO_PASSWORT`, danach dieselben Module und Abgaben ohne Duplikate. README «Testzugänge» mit Platzhalter für den Bereitstellungsweg.
- **Deployment:** Preview von PR #61 durch Netlify «Team protection» gesperrt (401) – nicht angemeldet; stattdessen die Live-Seite geprüft (Login/Registrieren 200, geschützte Seiten 303 → `/login`, Security-Header gesetzt), Screenshot `2026-12-01_ap9_produktion-login.jpg`.
- **Offen für Matteo:** `DEMO_PASSWORT` setzen und `seed.js --demo` ausführen (zweimal, keine Duplikate), Passwort-Weg im README eintragen.
- **Nach dem Review:** Demo-Passwort aus der Umgebungsdatei statt von der Kommandozeile (sonst in der Shell-History), `pruefeDemoPasswort` ohne `??`-Kette, `ohneGeheimnisse` maskiert auch `DEMO_PASSWORT`, Link auf den Tab «Actions» in 4.2.4. `DEMO_PASSWORT=` in `.env.example` ergänzt Matteo (die Datei ist für den Agenten gesperrt). Issues #38 und #49 bleiben offen, bis Demo-Konto und CI-Screenshot da sind.
- **CI-Lauf:** erster Lauf auf PR #65 grün (Node 22 und 24, 34 s), Screenshot `docs/extensions/2026-12-01_ci-actions-gruen.jpg`.
- **Nachweise:** 226 Tests, Prettier, Build; Review-Bericht `docs/extensions/2026-12-01_pr-reviewer-ap9.md`; D42.
