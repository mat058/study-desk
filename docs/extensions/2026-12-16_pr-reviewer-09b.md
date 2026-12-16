# Review PR-Branch `docs/nachbereitung` (Rezept 09b, Teil A, B, D)

**Geprüft am 16.12.2026 von:** Subagent `pr-reviewer` (Opus 5.5). Grundlage: `git diff main...HEAD` (5 Commits, 14 Dateien), Rezept 09b, `CLAUDE.md`. Jede Codestelle in `verstaendnisfragen.md` gegen den Code gelesen. Selbst ausgeführt: `npm run lint` sauber, `npm test` 226 grün, `npm run build` mit Platzhalter-`DB_URI` grün.

## 1 Urteil
**Erst kurz nachbessern** (ein Muss-Punkt). 20 von 21 Antworten fachlich korrekt, alle 26 relativen Links und Anker stimmen, keine Secrets im Diff.

## 2 Muss
1. **Frage 6 (Toast bei normaler Navigation) fachlich falsch.** Bei einem Link-Klick läuft der Root-`load` (`src/routes/+layout.server.js`) nicht neu, weil er nur Cookies benutzt und SvelteKit Cookies nicht als Abhängigkeit verfolgt. `data.flash` bleibt dasselbe Objekt, `{#key}` reagiert nicht, der Toast behält seinen Zustand (ein offener roter Toast bleibt sichtbar). Empfehlung: im Browser bestätigen.

## 3 Sollte
1. Wortlaut von Frage 10 und 16 gekürzt (Klammerzusätze fehlen).
2. Matteos Einschätzung stammt aus einer Auswahl; «Aufwand danach» fehlt; der Halbsatz «mit mehr Zwischenprüfungen …» ist eine Deutung von Claude.
3. `ki-einsatz.md` §5a: «Matteo hat die Berichte gelesen» ist nicht belegt.
4. «22:15» ohne «ca.»; Rezept 09b widerspricht sich (Z. 20 vor, Z. 23 nach der Abgabe).
5. README 6.2 «wird bei der Implementierung ergänzt» und 6.3 «(ab der Implementierung)» veraltet.

## 4 Kann
- Zeilenbereiche `createDeadline` (319–337), `updateDeadline` (339–356), `deleteModule` (277–292) um 1 verschoben.
- Frage 20: Timeout der Serverauswahl (MongoDB-Standard 30 s) erwähnen – nicht gemessen.
- Doppelte Leerzeile vor §5a; README Testzugänge «Passwort: Das Passwort steht …» doppelt.

## 5 Akzeptanzkriterien
Erfüllt: `.en.save`/`*.save`, `uebung11_abgabe.md`, Testzugänge, Status-Dateien, Foto bewusst verschoben, Lint/Tests. Teilweise: 21 Fragen (Frage 6, Wortlaut 10/16), §5a (Stichworte aus Auswahl). Bericht und PR folgen nach dem Review.

**Secrets:** `.env.example` mit 3 neuen Zeilen; Diff durch Hook gesperrt. Ob `DEMO_PASSWORT=` leer ist, konnte der Reviewer nicht prüfen (Claude Code hat es vor dem Commit mit maskierter Ausgabe geprüft: Zeile ohne Wert).

## 6 Fragen an Matteo
1. Roter Toast offen auf `/abgaben`, Klick auf «Module» in der Sidebar: Bleibt er stehen? Warum läuft `+layout.server.js` dabei (nicht) neu?
2. Warum reicht der reguläre Ausdruck in `ruecksprungZiel` allein nicht, wozu dient `module.some(...)`?
3. Was müsste sich an `seed.js` ändern, um das Demo-Passwort zu wechseln, ohne dass es in Code, Ausgabe oder Shell-History landet?

## 7 Umsetzung (Claude Code, 16.12.)
- **Muss 1:** Antwort 6 nach dem Befund neu geschrieben. Im Browser nicht nachgeprüft (die App braucht eine Datenbankverbindung über die gesperrte Umgebungsdatei) – Matteo prüft das beim Abhaken.
- **Sollte 1, 3, 5:** umgesetzt (Wortlaut ergänzt; Satz zu den Berichten ersetzt durch «Matteo hat beim Merge-Lauf die PRs geprüft und freigegeben»; README 6.2/6.3 nachgeführt).
- **Sollte 2:** Deutung gestrichen, nur Matteos Auswahl bleibt. Einen Satz zum Aufwand danach ergänzt Matteo selbst.
- **Sollte 4:** «ca. 22:15» ergänzt; den Widerspruch im Rezept (Z. 23) lässt Claude Code stehen, weil das Rezept vom Chat stammt – die Doku folgt Z. 20.
- **Kann:** Zeilenbereiche, Leerzeile und Testzugänge-Text korrigiert; Hinweis zum Timeout bei Frage 20 nicht übernommen (nicht gemessen).
