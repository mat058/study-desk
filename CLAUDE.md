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
- Stand 2026-12-01: **AP 0–9 gemergt** (PR #53, #54, #56, #58, #59, #61–#65; Merge-Lauf 01.12., von Matteo freigegeben). AP 6 Abgaben (D39), AP 7 Dashboard (D40), AP 8 Modul-Space (D41), AP 9 CI + Demo-Konto (D42) im autonomen Lauf (D38) gebaut, je mit `pr-reviewer`. CI (Node 22 + 24) läuft auf jedem PR und auf `main`; Production nach dem Merge geprüft. Übersicht `docs/organisation/2026-12-01_autonomer-lauf.md`.
- Gestapelte PRs mergen: **vor** dem Merge mit `--delete-branch` die Base des nächsten PR auf `main` stellen (sonst schliesst GitHub ihn); Netlify baut die Preview nach dem Base-Wechsel erst bei einem neuen Commit.
- Stand 2026-12-16: **Nachbereitung 09b** auf Branch `docs/nachbereitung` (PR, Closes #38): Demo-Konto angelegt (01.12.), Passwortweg im README, 21 Verständnisfragen beantwortet (`docs/04-prototype/verstaendnisfragen.md`, Matteo hakt ab), `ki-einsatz.md` §5a, Übung 11 dokumentiert (abgegeben 01.12., 22:21). Coaching W13 fand nicht statt; Usability-Test folgt später.
- Login-Foto (#57): aktuelles Bild ist nur ein **Testbild**, Matteo ersetzt es später durch ein eigenes (Weg b im Rezept 09b) – nicht als fertig behandeln.
- Stand 2026-12-16: **AP 10 aufgeteilt** in 10a Kanban und 10b Suche/Typ-Filter/Sortierung (ein gemeinsamer Plan). **10a umgesetzt** auf Branch `feat/kanban` (PR offen, D43): `?ansicht=kanban`, `StatusButton.svelte` gemeinsam für Liste/Kanban/Modul-Space, Filter-Namen nur noch in `filterParameter`/`leseFilter`. Kanban-Issue ist #72 (#31 ist US-22, nicht Kanban). 10b startet erst nach dem Merge von 10a (#29: Typ-Filter + Sortierung nach Priorität statt Prio-Filter, Kommentar in #29 beim Start).
- Nächstes: Matteo hakt Verständnisfragen 22–24 ab und merged 10a; löscht die Test-Konten `ap4-test`, `ap5-test`, `ap5-test2`, `ap6-test`, `ap6-test2`, `ap7-test`, `ap10-test`; dann 10b.
- Offen: Fehler-/Erfolgsfarben mit Figma abgleichen; Mockup-Befund «ausgefüllte Werte nicht grau»; Ideen #52, #60, #66 (kleine Grenzen aus den Reviews); `svelte-check` für die CI (#49).
- Regeln: **Modellregel D29** (`opusplan`; Sonnet setzt um; Opus für Architektur, Security, wichtige Reviews; Fable nie für Security; nach der Plan-Freigabe Modell **und** Modus umstellen; Details `docs/ki-einsatz.md` 1a). Modell pro AP im Rezept und in `docs/ki-einsatz.md` §5 dokumentieren. Hooks sperren `.env`, Prettier/Tests laufen automatisch; vor jedem PR `pr-reviewer` (D28). Nach jedem AP: `docs/ki-einsatz.md` §5, `docs/ai-log.md`, README 3.4, Screenshots.
