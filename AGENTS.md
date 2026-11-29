# AGENTS.md – StudyDesk

Projektinformationen und Regeln für KI-Agenten (Coding-Agents).

**Die vollständigen Regeln stehen in [CLAUDE.md](CLAUDE.md).** Diese Datei fasst das Wichtigste zusammen, damit jeder Agent (und jede Leserin) den Einstieg findet.

## Projekt
- **StudyDesk:** Webapp für Studierende – Module, Abgaben/Deadlines und Lernzeit an einem Ort. Einzelprojekt im Modul Prototyping (ZHAW, HS26).
- **Stack:** SvelteKit 3 (Svelte 5, Runes), JavaScript, MongoDB Atlas, Netlify.
- **Plan:** [docs/04-prototype/implementierungsplan.md](docs/04-prototype/implementierungsplan.md) (Routen, Komponenten, Datenmodell, Arbeitspakete).

## Befehle
- `npm run dev` – lokal starten · `npm run build` – Build · `npm run lint` – Prettier-Check · `npm test` – Tests (Vitest, sobald eingerichtet)

## Wichtigste Regeln
1. DB-Zugriff nur in `src/lib/server/db.js`; Laden in `+page.server.js` (`load`), Schreiben über Form Actions.
2. Jede Abfrage filtert nach `userId` (Daten gehören genau einem User).
3. Jedes Formular: Validierung auf dem Server und sichtbares Feedback (Erfolg/Fehler).
4. Eigenes CSS mit Design-Tokens aus `src/app.css`, kein CSS-Framework.
5. Einfacher, kommentierter Code (Deutsch) – Matteo muss ihn erklären können.
6. Ein Issue pro Arbeitspaket, Branch `feat/<name>`, Pull Request, Conventional Commits auf Deutsch.
7. Keine Secrets lesen oder ausgeben, Feature-Branch selbst committen, pushen und PR erstellen, nie auf `main` pushen; mergen nur, wenn Matteo es für genau diesen PR im Chat ausdrücklich sagt (D32), nie `npm audit fix --force`.
8. Nach jedem Schritt Doku nachführen: README, `docs/ai-log.md`, `docs/ki-einsatz.md`, Screenshots nach `docs/SCREENSHOTS.md`.

## Arbeitsweise mit dem Agent
- Modell: `opusplan` (planen mit Opus im Plan-Modus, umsetzen mit Sonnet), siehe `.claude/settings.json`. Modellregel nach Aufgabentyp (Haiku, Sonnet, Opus, Fable): [docs/ki-einsatz.md](docs/ki-einsatz.md) Abschnitt 1a, Entscheid D29.
- Grössere Schritte zuerst im Plan-Modus besprechen; Matteo gibt den Plan frei.
- Hooks: `.env` gesperrt, Prettier und Tests nach jeder Änderung (`.claude/hooks/`). Vor jedem Pull Request: Subagent `pr-reviewer` (`.claude/agents/`).
- Commands: `/doku-check`, `/erweiterung`, `/session-end`, `/security-check` (in `.claude/commands/`).
- Prompt-Rezepte: [docs/prompts/](docs/prompts/).
