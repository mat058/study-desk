# 00 – Implementierung planen (Start Übung 11)

**Datum:** 2026-11-29 · **Phase:** Prototype · **Issue:** #36, #37, #50 (Überblick über alle Arbeitspakete)

## Ziel
Der Agent kennt Projekt, Plan und Regeln und bestätigt den Implementierungsplan, bevor Code entsteht.

## Kontext (relevante Dateien)
`CLAUDE.md`, `AGENTS.md`, `docs/04-prototype/implementierungsplan.md`, `docs/01-understand/2026-11-12_requirements.md`, `docs/03-decide/mockup-2026-11-29/`, `docs/03-decide/mockup-review/README.md`, `docs/decisions.md`

## Auftrag
Im **Plan-Modus** (Shift+Tab) einfügen:

```
Lies CLAUDE.md, AGENTS.md und docs/04-prototype/implementierungsplan.md.
Schau dir die Mockup-Screens in docs/03-decide/mockup-2026-11-29/ und das Datenmodell in
docs/01-understand/2026-11-12_requirements.md (Abschnitt 4) an.

Prüfe den Implementierungsplan gegen den aktuellen Code (src/) und die SvelteKit-3-Dokumentation:
1. Passt die Routen- und Komponentenstruktur? Was würdest du ändern und warum?
2. Gibt es Risiken (Netlify, MongoDB-Verbindung, Sessions, env)?
3. Welche Pakete brauchen wir zusätzlich (so wenige wie möglich)?

Ändere noch keinen Code. Antworte kurz und auf Deutsch. Stelle mir Fragen, wenn etwas unklar ist.
```

## Modell und Werkzeuge
- **Plan:** Opus (Plan-Modus, `opusplan`) · **Umsetzung:** Sonnet · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen** (z. B. `/model opus` für einen Bug) mit Grund hier notieren: _keine_
- **Commands/Skills:** _nach der Ausführung eintragen (z. B. `/doku-check`, `/session-end`)_

## Akzeptanzkriterien
- [ ] Agent fasst den Plan korrekt zusammen
- [ ] Abweichungen und Risiken sind benannt und von mir entschieden
- [ ] Änderungen am Plan in `implementierungsplan.md` und `decisions.md` nachgeführt

## Ergebnis & eigene Anpassungen
- **Ausgeführt:** 29.11.2026 in Claude Code. **Modell: Sonnet** – nach D29 wäre eine Architektur-Prüfung ein Fall für Opus. Ursache: Der Prompt lief nicht im Plan-Modus, darum hat `opusplan` nicht auf Opus geschaltet. Claude Code hat selbst darauf hingewiesen. Das Ergebnis war trotzdem brauchbar; künftig vor dem Einfügen Shift+Tab und das Modell in der Fusszeile prüfen.
- **Ergebnis:** Struktur bestätigt; fünf Änderungen (Toast nach Weiterleitung über Flash-Cookie und vor die Module, Seed früher, bestehende Dateien verschieben, fehlende Dateien `+error.svelte`/`app.d.ts`/`konstanten.js`, Abmelden als `+server.js`), Risiken (Zeitzone, Top-level-Connect, Atlas/Netlify, Sessions, ObjectId, Env, Passwort-Details, Rate-Limit), nur `vitest` als neues Paket.
- **Eigene Entscheide:** vier Rückfragen beantwortet (Flash-Cookie + Reihenfolge, Datum mit Uhrzeit in Zürcher Zeit, Modul-Löschen mit Anzahl, eigene Test-DB) → D30; Plan in `implementierungsplan.md` nachgeführt.
