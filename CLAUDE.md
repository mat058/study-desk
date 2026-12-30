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
- Stand 2026-12-23: **AP 0–9, 10a, 10b und 10c gemergt** (PR #73, #76, #86; D43, D44, D45). **Usability-Kurztest Kleinklasse** vom 16.12. ausgewertet (PR #82; getestete Stände siehe README 3.5, Tag `kk-test-2026-12-16`), Auswertung in `docs/05-validate/`, abgeleitete Verbesserungen als Issues #77–#81. Filter-Namen und Standardwerte nur in `filterParameter`/`leseFilter` (`src/lib/abgaben.js`).
- 10c (#77, D45) gemergt (PR #86): Dashboard trennt kommende und überfällige Abgaben, Wochenkarte mit Zeitraum und nächster Frist (375-px-Ansicht von Matteo in den DevTools geprüft, 22.12.2026). 10e (#81, D46) umgesetzt: Bei Typ «Prüfung» Uhrzeit leer und Pflicht, nie still 23:59 (PR #89). Nächstes: #78 (Performance messen) steht auf «Als Nächstes»; AP 11 (getestete Version, #14). 10f Teil 1 PDF-Import mit KI (#41, D47) gemergt (PR #94; Preview und `pruefe-db.js` von Matteo OK, Dauer auf Netlify nicht notiert); KI-Zugriff nur in `src/lib/server/ki-import.js`. 10g Teil A «Termin offen» (D48) umgesetzt, auf der Preview mit 3DA getestet und gemergt (PR #96); **10g Teil B** «Modul aus PDFs» (US-17, D54) gemergt (PR #104; Matteo auf der Preview getestet am 24.12., Dauer auf Netlify nicht notiert); Modulfelder und Import-Regeln in `src/lib/modul-import.js`, `server/import-ablauf.js`. Netlify-Production-Deploys waren seit 16.12. 14:18 pausiert (Credits): vor AP 11 klären, ob sie laufen; die Live-App zeigt sonst weder 10a noch 10b.
- Matteo: Test-Konten löschen (`ap4-test` … `ap7-test`, `ap10-test`, `ap10c-test@example.test`, `ap10e-test@example.com`, `ap10f-test@example.com`, `ap10f-test2@example.com`, `ap10j-b-test@example.com`, `ap10j-b-messung@example.com`, `ap10g-test@example.com`, `ap10g-test2@example.com`, `ap10j-c-test@example.com`, `ap10j-c-test2@example.com`, `tp1`/`tp2@example.ch` aus dem Kurztest; Reminder). Login-Foto ist ersetzt (10m); Quelle des alten Herbstwald-Fotos seit 29.12. in `docs/sources.md` (Pexels); #57 ist geschlossen.
- Offen: Fehler-/Erfolgsfarben mit Figma abgleichen; Mockup-Befund «ausgefüllte Werte nicht grau»; Ideen #52, #60, #66 (inkl. Review 10a); `svelte-check` für die CI (#49). Gestapelte PRs: vor dem Merge die Base des nächsten PR auf `main` stellen.
- **10h A** «Flexible Termine» (D49) gemergt (PR #97): sichtbar heisst alles «Termine», **Adressen, Datei- und Funktionsnamen und die Collection `deadlines` bleiben `abgaben`/`deadlines`**; `datum` ist `JJJJ-MM-TT`, `JJJJ-MM` oder `''` (immer `terminArt`/`fristDatum` verwenden).
- **10j** (ersetzt 10h B, Rezept `docs/prompts/10j_import-oberflaeche-und-details.md`): **Teil A** Import-Oberfläche und Felder (D51) gemergt (PR #100, auf der Preview getestet); **Teil B** Status/Kanban, Präsenzpflicht, Zahnrad (D52) gemergt (PR #101): Status-Regeln nur in `statiFuer`/`gueltigerStatus`/`pruefeStatuswechsel` (`src/lib/abgaben.js`), Typ-Merkmale in `konstanten.js` (`istEreignis`, `istBewertbar`). Sessions immer im Projektordner starten, sonst fehlen Hooks und `pr-reviewer`.
- **10j Teil C** Termin-Details im Modul-Space (D53, Branch `feat/termin-details`) gemergt (PR #102, auf der Preview getestet). Was sich dort ändern lässt, steht nur in `pruefeAngaben` (`validierung.js`). 10g Teil B holt vor Änderungen an `module/[id]/+page.*` den Stand von `main`.
- **10k** «Noten» (D56, #105, Branch `feat/noten`) gemergt (PR #112; `pruefe-db.js` und Preview von Matteo am 24.12. OK); offen: Doppelzählung #110. Nachgetragene Module (`nurNote`) filtert `db.js` aus allen Modul-Funktionen ausser `getAlleModule` und den Noten-Funktionen. Testkonten `ap10k-test@example.com`, `ap10k-nojs@example.com` löschen.
- **Reihenfolge (Matteo, 23./24.12.):** 10j A und B → 10j C und 10g Teil B → 10l → 10k → 10i Kalender. **Danach keine neuen Funktionen.** **10l** «Wöchentliche Übungen» (D55, #108) gemergt (PR #111; Matteo auf der Preview getestet am 24.12., Dauer nicht notiert); Testkonto `ap10l-test@example.com` löschen.
- **10i** «Kalender» (D50, #34) von Matteo auf der Preview getestet (24.12.) und gemergt (PR #114): `?ansicht=kalender&monat=JJJJ-MM`, Raster und Bündelung nur in `src/lib/kalender.js`. **Keine neuen Funktionen mehr.** Offen: README-3.4-Screenshots gesammelt ersetzen; offene Review-Punkte in #66; Testkonten `ap10i-test@example.com`, `ap10i-test2@example.com`, `ap10i-test3@example.com` löschen.
- **10m** «Feinschliff der Oberfläche» (D57, #79, #80, #57, Branch `feat/feinschliff`): gemergt (PR #116), Test auf dem iPhone durch Matteo offen. Touch-Masse und 16 px nur in `src/app.css`; `/datenschutz` nachführen, wenn sich gespeicherte Daten, Cookies oder die KI-Nutzung ändern. Testkonto `ap10m-test@example.com` löschen.
- **10n** «Tempo und Technik» (D58, #78, #110, #95, #117) gemergt (PR #115): Datenbank seit 29.12. in N. Virginia; unabhängige Abfragen mit `Promise.all`; Kontolöschung in `konto-loeschen.js` (seit 10o in `src/lib/server/`). Messung nach dem Umzug und `pruefe-db.js` von Matteo OK (29.12.); Cluster Frankfurt vor der Abgabe löschen (Matteo). Testkonto `ap10n-test@example.com` löschen. 
- **10o** «Einstellungen» (D59, #118) gemergt (PR #119): Preview (auch Demo-Konto) und `pruefe-db.js` gegen Atlas von Matteo OK (29.12.), Production-Deploys laufen. Kontolöschung nur in `src/lib/server/konto-loeschen.js`, Demo-Adresse nur in `src/lib/demo.js`. Neue Sessions tragen die `passwortVersion`. **Danach wieder Funktionsstopp**, nächstes: getestete Version einfrieren (#14), Test am 2./3.1. (#107).
- **10p** (D60, #121, #43) gemergt (PR #122, 29.12.; #120 damit auch auf `main`). Offen bei Matteo: `.ics` in Apple Kalender importieren und Abo auf der Live-App (danach US-27 abhaken, #43 schliessen), `pruefe-db.js` gegen Atlas, falls noch nicht gelaufen. Kalender-Datei nur in `src/lib/ics.js`, öffentliche Route `src/routes/abo/`; der Abo-Token kommt nie in Logs oder Screenshots echter Konten. **Jetzt Funktionsstopp**, nächstes: getestete Version einfrieren (#14), Test am 2./3.1. (#107).
- **10q** «Heuristik-Fixes» (D61, #106, Branch `fix/heuristik`): Gemergt (PR #125, 29.12.; #124 damit auch auf `main`). Doppelklick auf der Preview geprüft (Bericht Kap. 5). Matteo: Testkonten `ap10q-test@example.com`, `ap10q-preview@example.com` löschen. **AP 11** (#14, Rezept `docs/prompts/11_getestete-version.md`): Tag `usability-test-2027-01-03` und Branch `test/usability-2027-01-03` auf `db200d1` (keine Commits mehr auf dem Branch); Matteo legt das Netlify-Projekt an, dann Teil 2. PR #126 erst nach dem Test mit der Auswertung mergen.
- **10r** «Eigener Durchgang» (D63, #127, Branch `feat/eigener-durchgang`): Gemergt (PR #129, enthält #126). Nach dem Merge neuen Test-Tag und Branch setzen (z. B. `-v2`, alte nicht verschieben); Teil G (#130) erst danach. **Teil G** Landingpage (D65, Branch `feat/landingpage`): **PR #131 offen** (CI und Preview grün, Matteo prüft); erst mergen, wenn `-v2` auf dem Stand davor (`8f29615`) gesetzt ist. Testkonten `ap10r-test@example.com`, `ap10r-shot@example.com` löschen.
- **10s** «Lernzeit» (D64, #44): gemergt (PR #128, 30.12.), mit Dashboard-Karte. Offen bei Matteo: `pruefe-db.js` gegen Atlas und Test der Lernzeit, falls noch nicht gemacht; Testkonto `ap10s-test@example.com` löschen. Danach neuen Test-Tag setzen (10r und 10s). Reine Logik in `src/lib/lernzeit.js`; der Timer steht in `users.timer`.
- **10t** «Facelift» (D66, #132, Branch `feat/facelift`): **PR #133 offen** (CI und Preview grün, Matteo prüft; Import-Vorschau ungeprüft). Fertig vor dem Einfrieren am 2.1.; nach dem Merge Test-Tag `-v2` neu setzen (enthält dann die Landingpage; die ältere Notiz zu `8f29615` bei 10r ist damit überholt). Testkonten `ap10t-test`, `ap10t-shot`, `ap10t-leer`, `ap10t-bild`, `ap10t-foto@example.com` löschen. Rezept 10u (eine PDF-Ablage) ist zurückgestellt: erst nach dem Test entscheiden. Rückstand-Regel nur in `istRueckstand` (`src/lib/abgaben.js`).
- **10v** «Import und Modulformular aufgeräumt» (D67, #134, Branch `feat/import-aufgeraeumt`; #133 ist gemergt): umgesetzt, **PR #135 offen** (CI und Preview grün; Matteo: Preview mit den A2-PDFs, `pruefe-db.js`; Testkonto `ap10v-test@example.com` löschen). Import-Limit 20 pro Konto und **Monat**. Ganze Präsenzwoche = `datum` Freitag + `ganzeWoche`. Test-Tag `-v2` erst nach dem Merge setzen.
- **10w** «Termine und Leistungsnachweise getrennt» (D68, #136, Branch `feat/leistungsnachweise`; #135 ist gemergt): umgesetzt, **PR #137 offen**. Noten nur am Nachweis (`modul.leistungsnachweise[]`), berechnet in `berechneteNote` (`module.js`); Termine haben nur noch `bewertung`. Matteo: Preview-Test, `pruefe-db.js`, `seed.js --demo --reset`, Testkonto `ap10w-test@example.com` löschen. Mergen nur bis Fr 1.1. abends, sonst friert `main` mit #135 ein.
- Regeln: **Modellregel D29** (`opusplan`; Sonnet setzt um; Opus für Architektur, Security, wichtige Reviews; Fable nie für Security; nach der Plan-Freigabe Modell **und** Modus umstellen; Details `docs/ki-einsatz.md` 1a). Modell pro AP im Rezept und in `docs/ki-einsatz.md` §5 dokumentieren. Hooks sperren `.env`, Prettier/Tests laufen automatisch; vor jedem PR `pr-reviewer` (D28). Nach jedem AP: `docs/ki-einsatz.md` §5, `docs/ai-log.md`, README 3.4, Screenshots.
