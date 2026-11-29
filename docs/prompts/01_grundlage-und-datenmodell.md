# 01 – Grundlage und Datenmodell (AP 0 + AP 1)

**Datum:** 2026-11-29 · **Phase:** Prototype · **Issue:** #36, #46

## Ziel
Design-Tokens stehen, `db.js` hat alle CRUD-Funktionen für Module und Abgaben, Validierung und Datumsfunktionen sind getestet.

## Kontext (relevante Dateien)
`docs/04-prototype/implementierungsplan.md` (Abschnitte 3, 5, 6, 8), `src/lib/server/db.js`, `src/routes/+layout.svelte`, `package.json`

## Auftrag
Branch: `feat/datenmodell-crud`. Zuerst im **Plan-Modus**, nach meiner Freigabe umsetzen:

```
Arbeitspaket 0 und 1 aus docs/04-prototype/implementierungsplan.md, Issues #36 und #46.

1. src/app.css mit den Design-Tokens aus dem Plan (Abschnitt 3) und Grundstilen; im Layout einbinden;
   Bootstrap-Klassen aus src/routes/+layout.svelte entfernen.
2. src/lib/server/db.js: CRUD für modules und deadlines nach Abschnitt 6.
   Jede Funktion bekommt userId als ersten Parameter und filtert danach.
   Ungültige oder fremde IDs geben null zurück. ObjectId als String zurückgeben.
   Indizes beim Start anlegen (users.email unique, sessions.expiresAt TTL).
3. src/lib/validierung.js und src/lib/datum.js als reine Funktionen (ohne DB), Rückgabe { ok, fehler: { feld: text } }.
4. Vitest einrichten (npm test) und Tests für validierung.js und datum.js schreiben.
5. src/lib/konstanten.js (Typ, Status, Priorität, Modulfarben) und src/app.d.ts (locals.user, Flash).
6. Bestehende Startseite nach src/routes/(app)/+page.svelte verschieben (Platzhalter bleibt).
7. db.js ohne top-level await client.connect(); ObjectId.isValid() prüfen; DB-Name aus DB_NAME (Standard studydesk,
   in src/env.js und .env.example ergänzen – .env selbst nicht anfassen, das macht Matteo).
8. datum.js rechnet in Europe/Zurich; deadlines speichern datum 'YYYY-MM-DD' und zeit 'HH:MM' (Standard 23:59).
9. Noch keine Seiten bauen.

Grundlage: Abschnitte 3, 5, 6 des Plans inkl. «Technische Regeln aus der Plan-Prüfung» (D30).

Regeln: CLAUDE.md. Code einfach halten und auf Deutsch kommentieren, ich muss jede Funktion erklären können.
Am Schluss: npm run lint, npm test, npm run build ausführen und mir sagen, was ich im Browser prüfen soll.
Kein git push.
```

## Modell und Werkzeuge
- **Plan:** Opus (Plan-Modus, `opusplan`) · **Umsetzung:** Sonnet · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen** (z. B. `/model opus` für einen Bug) mit Grund hier notieren: Plan und Umsetzung liefen mit Sonnet 5.5, weil die Einstellung `opusplan` in der Desktop-App nicht gegriffen hat (kein Opus-Plan). Review wie vorgesehen mit Opus (`pr-reviewer`). Semester-Fix, Doku-Abschluss und Pull Request danach mit Opus 5.5 (`/model opus` durch Matteo).
- **Commands/Skills:** Subagent `pr-reviewer`; `/doku-check` und `/session-end` noch offen

## Akzeptanzkriterien
- [x] `npm test`, `npm run lint`, `npm run build` laufen ohne Fehler (Lint: nur die bestehenden Markdown-Warnungen, siehe #47; `src/` sauber)
- [x] Alle DB-Funktionen filtern nach `userId`
- [ ] Ich kann jede Funktion in `db.js` in einem Satz erklären
- [x] README 3.4.2 (Daten & Schnittstellen) und `docs/ki-einsatz.md` Abschnitt 5 nachgeführt

## Nach der Umsetzung
1. `@agent-pr-reviewer prüfe dieses Arbeitspaket` → Befunde beheben lassen
2. Selbst im Browser testen, die drei Verständnisfragen des Reviewers beantworten
3. `/doku-check`, dann `/session-end`
4. Committen, Pull Request, Merge, Netlify prüfen

## Ergebnis & eigene Anpassungen
Ausgeführt am 29.11.2026 auf Branch `feat/datenmodell-crud`. Der eingesetzte Prompt war gegenüber dem Rezept erweitert (Inter als woff2, Lizenz in `sources.md`, Anzahl gelöschter Abgaben, `countDeadlinesOfModule`, Fall «23:59 / 22:00 in Zürich»).
- `npm test`: 69 Tests grün (`datum`, `validierung`, `semester`, `db` mit Fake-Datenbank); Build und Dev-Server laufen; `npm run lint` meldet nur die 38 bereits bestehenden Markdown-Warnungen (auch auf `main`), `src/` ist sauber.
- Zusätzlich zum Auftrag: `validierung.js` gibt `werte` zurück, Abgaben prüfen das Modul des Users, `db.js` bricht ohne `userId` ab (D31).
- **Review (`pr-reviewer`, Opus):** «bereit für PR nach einer kleinen Korrektur». Gefunden: Grossgeschriebene IDs wurden von `alsObjectId` akzeptiert (Flag `i`), `moduleId` aber als Kleinbuchstaben-Text verglichen → beim Modul-Löschen wären Abgaben ohne Modul zurückgeblieben (auslösbar über eine angepasste URL). Behoben: nur Kleinbuchstaben gelten, Test dafür ergänzt (rot, dann grün). Zusätzlich übernommen: Lesbarkeit in `db.js` (`const sammlung = await …`), Kommentare zu Promise, fehlendem `connect()`, `en-CA`/`formatToParts` und dem Fake-Test, leeres `$set` bei `updateModule`, `STANDARD_ZEIT` und `#lib`-Imports. Bewusst nicht geändert: Kürzel bleibt Pflichtfeld (Mockup M09 markiert es mit *; US-04 nennt es nicht), `ObjectId.isValid()` bleibt (Vorgabe D30).
- **Nachbesserung nach Hinweis von Matteo:** `getModules` sortierte das Semester als Text (HS26 vor FS27). Neu rechnet `src/lib/semester.js` jedes Semester in eine Zahl um (FS26 = 2026, HS26 = 2026.5); `getModules` sortiert damit neuestes Semester zuerst, dann nach Name. Tests zuerst rot, dann grün (Commit de838da).
- Prüfskript `scripts/pruefe-db.js` für den Test von `db.js` gegen Atlas (führt Matteo aus, weil der Agent `.env` nicht lesen darf). Ohne Atlas getestet: fehlende `DB_URI` und nicht erreichbare DB ergeben `FEHLER` und Exit-Code 1, ein Passwort in der Adresse erscheint nicht in der Ausgabe. Der Erfolgsfall ist nur mit Atlas prüfbar.
- Offen: `db.js` mit dem Prüfskript gegen Atlas prüfen (`DB_NAME` in `.env` setzen oder weglassen), Figma-Werte der Tokens (Rot/Grün) mit Seite «0 Komponenten» abgleichen.
