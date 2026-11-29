# CLAUDE.md – StudyDesk (Projektkontext für KI-Agenten)

Type: solo-small
Notion history: https://app.notion.com/p/4149c8c5db4c81a2a08dd3e0843f7cee
Todo list: Study Desk
Board: https://github.com/users/mat058/projects/2

## Projekt
- ZHAW Prototyping HS26, Einzelprojekt von Matteo Rotzer. Ziel: **Note 6** (100 Punkte).
- **StudyDesk**: Webapp für Studierende, die Module, Leistungsnachweise/Deadlines und Lernzeit an einem Ort verwaltet (statt verteilt auf Moodle, Mail, Reminders). Zielgruppe: Studierende (ZHAW).
- Webapp mit **SvelteKit 3** (Svelte 5, Runes), JavaScript, **MongoDB Atlas**, Deployment auf **Netlify**.
- Aufgabenstellung & Bewertung: siehe `README.md` (Vorlage) und `docs/`.
- Methodik in 5 Phasen: Understand/Define → Sketch → Decide → Prototype → Validate.
- KI-Modelle (D21): Chat mit Opus; Claude Code mit `opusplan` (`.claude/settings.json`) – Planung im Plan-Modus (Opus), Umsetzung mit Sonnet. Bug nach 2 erfolglosen Versuchen → `/model opus` für die Diagnose. Vor Merge von Login/Auth → `/security-check` im Plan-Modus. Verwendetes Modell und Skills/Commands in jedem `docs/ai-log.md`-Eintrag nennen.

## Pflicht-Anforderungen (nie gefährden)
- Daten aus der DB laden **und** erstellen/bearbeiten können (CRUD), mehrere Pages, Navigation/Workflows.
- App online erreichbar; getestete Version separat deployt + Git-Tag.
- Alle fremden Inhalte in `docs/sources.md` mit Lizenz. Keine Secrets im Repo (`.env` ist ignoriert).

## Code-Konventionen
- Struktur wie im Unterricht: DB-Zugriff nur in `src/lib/server/db.js`; Laden in `+page.server.js` (`load`), Schreiben via **Form Actions**.
- Imports über `#lib/...`. Svelte 5 Runes (`$props`, `$state`, `$derived`).
- Jede Form: Validierung + sichtbares Feedback (Erfolg/Fehler). Code kommentieren (Deutsch).
- Styling: eigenes CSS mit Design-Tokens in `src/app.css`, Styles pro Komponente, kein CSS-Framework (D24).
- Login selbst gebaut: `scrypt`, Session-Cookie, Sessions in MongoDB, `hooks.server.js` (D25). Jede DB-Funktion filtert nach `userId`.
- Reine Logik (Validierung, Datum) in `src/lib/*.js` mit Vitest-Tests.
- Code so halten, dass Matteo ihn erklären kann (Java/Python-Hintergrund) – lieber einfach als clever.

## Git
- Conventional Commits auf Deutsch: `feat: …`, `fix: …`, `docs: …`, `refactor: …`, `chore: …`; Issue referenzieren (`#12`).
- Kleine Commits, ein Thema pro Commit. Claude Code committet und pusht den Feature-Branch selbst und erstellt den PR (D32); Matteo prüft. Gemergt wird nur, wenn Matteo es für genau diesen PR im Chat ausdrücklich sagt (z. B. «merge #53»), dann mit `gh pr merge`. Features auf Branch `feat/<name>`, Merge via Pull Request.

## Doku-Regeln (WICHTIG – immer einhalten)
**Die gesamte Dokumentation ist Aufgabe von Claude:** README (alle Kapitel), `docs/` (ai-log, decisions, sources, SCREENSHOTS-Checkliste, Phasen-Artefakte) nach jedem Schritt selbst nachführen – nicht nur vorschlagen. Matteo liefert Inhalte/Entscheide und prüft; Claude meldet oben kurz, was angepasst wurde.

**Jede Änderung** (Code, Doku, Entscheid) wird präzise dokumentiert: was, warum, wo (Datei/Codestelle) – und mit Screenshot belegt, sofern sichtbar. Ablage und Namensschema: `docs/SCREENSHOTS.md`; Texte in `docs/` bzw. README-Kapitel. Kein Schritt gilt als fertig ohne diesen Nachweis.

Während der Implementierung beginnt jede Antwort mit der Zeile «📦 STAND» (aktuelles Arbeitspaket, erledigte, nächstes). Nach jedem abgeschlossenen Arbeitspaket die Spalte «Status» in `docs/04-prototype/implementierungsplan.md` Abschnitt 7 nachführen.

Bei **jeder** Antwort **ganz oben** einen kurzen Block «⚡ JETZT WICHTIG» ausgeben (Matteo liest unten nicht mehr). Nur Zeilen aufführen, die gerade zutreffen – leere/irrelevante weglassen, je max. 1 Zeile:

```
📦 STAND: AP <Nr. + Name> · erledigt: <AP-Nummern> · nächstes: <AP>   (Quelle: docs/04-prototype/implementierungsplan.md, Abschnitt 7, Spalte Status)
📋 DOKU
- Screenshot: <was genau, welcher Zustand> → <Zielordner/Dateiname>  (oder «keiner nötig»)
- README-Kapitel: <welches Kapitel ist betroffen, was ergänzen>
- KI-Log: <Eintrag für docs/ai-log.md vorschlagen>
- Entscheid: <falls ein Entscheid getroffen wurde → docs/decisions.md>
- Quellen: <falls fremde Inhalte → docs/sources.md>
💾 COMMIT: <«jetzt committen» + fertige Nachricht im Format `typ: Beschreibung` – oder «noch nicht, weil …»>
🚀 VERBESSERUNG: <1–2 konkrete Ideen, wie die App besser wird (Usability, Feedback, Extras)>
❗ FEHLT NOCH: <was in App oder Doku als Nächstes fehlt>
```

- Screenshot-Konvention: `docs/SCREENSHOTS.md`.
- Erweiterungen (über Mindestumfang) immer nach Schema Kap. 4 dokumentieren: Beschreibung & Nutzen · Abgrenzung zum Mindestumfang · Umsetzung · Nachweise (Screenshot + Codestellen) · Bezug zur Evaluation.

## Grenzen für den Agenten
- Keine Secrets lesen/ausgeben, `.env` nie committen.
- Git (D32): Claude Code committet nach jedem fertigen, geprüften Schritt selbst (Conventional Commits auf Deutsch, Issue-Referenz), pusht den `feat/`-Branch selbst und erstellt den Pull Request mit `gh pr create` (Beschreibung: was, warum, Akzeptanzkriterien, Modell). **Nie direkt auf `main` pushen.** Mergen nur, wenn Matteo es für genau diesen PR im Chat ausdrücklich sagt (z. B. «merge #53», Nachtrag D32 vom 29.11.); nie von sich aus, und eine Freigabe gilt nie für einen anderen PR. Vor dem Merge `gh pr checks`: Die Netlify-Deploy-Preview muss erfolgreich sein, sonst stoppen und melden. Der Merge auf `main` löst den Production-Deploy aus. Kein `--force`.
- Keine fremden Bilder/Code ohne Quellen- und Lizenzangabe.

## Current status / next steps
- Stand 2026-11-29: **AP 0 + 1 gemergt** (PR #53). **AP 2 Layout und Sidebar umgesetzt, PR #54 offen** (Branch `feat/layout-sidebar`, closes #37 und #47): `navigation.js` (`istAktiv`, 77 Tests), `Icon.svelte`, `Sidebar.svelte`, Gruppen `(app)`/`(auth)`, Menü-Button < 768 px, `+error.svelte`; `npm run lint` prüft nur noch Code (`.prettierignore`). Netlify-Deploy-Preview grün (geschützt, Matteo prüft mit Netlify-Login).
- Vor dem Merge von #54: Matteo macht die 4 Screenshots (`docs/SCREENSHOTS.md`, README verlinkt sie schon) und sagt «merge #54». D33: Sidebar zeigt nur Dashboard, Abgaben, Module.
- Nächstes: AP 3 Login (#16, #17, #18, Board «Als Nächstes»; `/security-check` vor dem Merge; Name in der Sidebar aus `data.user`, `initialen()` evtl. umziehen; `/abmelden` als `+server.js`) → AP 4 Toast → AP 5 Module + Seed → AP 6 Abgaben → AP 7 Dashboard.
- Offen: Fehler-/Erfolgsfarben mit Figma abgleichen; Mockup-Befunde (Leer-Zustand M19, «X von Y», Badge «Überfällig», Erfolgs-Toast, ausgefüllte Werte nicht grau); Idee #52; `svelte-check` für die CI (#49); D32 steht in `docs/decisions.md` doppelt.
- Modell: Nach der Plan-Freigabe **Modell und Modus** umstellen (AP 2 lief deshalb ganz mit Opus 5.5, Abweichung von D29 dokumentiert).
- Hooks (`.claude/hooks/`): `.env` ist gesperrt; nach jeder Änderung laufen Prettier und (bei `src/lib`) die Tests. Vor jedem Pull Request: Subagent `pr-reviewer` (D28).
- **Modellregel (D29):** Standard `opusplan` (Opus plant, Sonnet setzt um). Sonnet: normales Coding, abgegrenzte Bugs, Tests, Terminal. Opus (`/model opus`): wenn Sonnet hängt, Bugs über mehrere Dateien, Architektur, Security-Review, wichtige Reviews. Fable: nur wenn Opus scheitert oder für lange autonome Läufe, nie für Security. Haiku: einfache Syntax-/Regex-Fragen. Wenn ein Modellwechsel sinnvoll wäre, Matteo darauf hinweisen. Details: `docs/ki-einsatz.md` Abschnitt 1a.
- **Modell dokumentieren:** pro Arbeitspaket im Prompt-Rezept und in `docs/ki-einsatz.md` festhalten, welches Modell für Plan, Umsetzung und Review lief und warum; jede Abweichung von `opusplan` mit Grund.
- Nach jedem Arbeitspaket: `docs/ki-einsatz.md` Abschnitt 5, `docs/ai-log.md`, README 3.4, Screenshots.
- Offen: Quelle des Login-Hintergrundbilds (Herbstwald) in `docs/sources.md`.
