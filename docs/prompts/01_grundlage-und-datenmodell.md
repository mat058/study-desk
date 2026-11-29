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
- **Abweichungen** (z. B. `/model opus` für einen Bug) mit Grund hier notieren: _keine_
- **Commands/Skills:** _nach der Ausführung eintragen (z. B. `/doku-check`, `/session-end`)_

## Akzeptanzkriterien
- [ ] `npm test`, `npm run lint`, `npm run build` laufen ohne Fehler
- [ ] Alle DB-Funktionen filtern nach `userId`
- [ ] Ich kann jede Funktion in `db.js` in einem Satz erklären
- [ ] README 3.4.2 (Daten & Schnittstellen) und `docs/ki-einsatz.md` Abschnitt 5 nachgeführt

## Nach der Umsetzung
1. `@agent-pr-reviewer prüfe dieses Arbeitspaket` → Befunde beheben lassen
2. Selbst im Browser testen, die drei Verständnisfragen des Reviewers beantworten
3. `/doku-check`, dann `/session-end`
4. Committen, Pull Request, Merge, Netlify prüfen

## Ergebnis & eigene Anpassungen
_nach der Ausführung ausfüllen_
