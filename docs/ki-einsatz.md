# KI-Einsatz – laufende Notizen (Grundlage für README Kap. 6)

Hier halte ich **konkrete Situationen** fest: was die KI gemacht hat, wie ich es geprüft habe, was gut ging, was nicht, und wie ich reagiert habe. Das chronologische Protokoll aller Sessions steht in [ai-log.md](ai-log.md); diese Datei ist die Reflexion dazu.

Leitfragen (aus Übung 11): Wie ist die Zusammenarbeit organisiert und warum? Wo setze ich KI ein, wo bewusst nicht? Was überlasse ich dem Agent, was mache ich selbst? Wie prüfe ich die Ergebnisse? Was hat sich bewährt, was würde ich anders machen?

## 1 Organisation der Zusammenarbeit

| Was | Wie | Warum | Beleg |
|---|---|---|---|
| Zwei Werkzeuge | Claude-Chat für Planung, Entscheide, Figma, Doku; Claude Code im Repo für die Implementierung | Planung braucht Überblick über Kursunterlagen und Bewertung, Code braucht das Repo und das Terminal | [CLAUDE.md](../CLAUDE.md), [AGENTS.md](../AGENTS.md) |
| Modellwahl | Planen mit Opus, umsetzen mit Sonnet (`opusplan`) | Fehler im Plan sind teuer, die Umsetzung eines freigegebenen Plans ist klar umrissen | D21, `.claude/settings.json` |
| Feste Regeln für den Agent | `CLAUDE.md` mit Code-Konventionen, Doku-Regeln, Grenzen (keine Secrets, kein Push ohne Freigabe) | Der Agent startet jede Session ohne Gedächtnis; die Regeln sorgen für gleichbleibende Qualität | [CLAUDE.md](../CLAUDE.md) |
| Ein Issue pro Schritt | Ich schreibe die Issues, der Agent arbeitet pro Issue auf einem Branch, ich prüfe den PR | Kleine, prüfbare Schritte statt eines grossen Wurfs | Board, Issues, PRs |
| Wiederverwendbare Aufträge | Prompt-Rezepte und Commands | Gleiche Aufgaben laufen gleich ab und sind nachvollziehbar | [prompts/](prompts/), `.claude/commands/` |

## 1a Welches Modell wofür – und warum

Für die Bewertung zählt, dass die Wahl begründet ist. Jede Session steht mit Modell im [ai-log.md](ai-log.md); hier die Regeln dahinter (Entscheid D21, D28).

| Aufgabe | Werkzeug / Modell | Warum dieses Modell |
|---|---|---|
| Planung, Analyse, Entscheide, Doku-Texte (Chat) | Claude Opus 5.5 | Viele Vorgaben gleichzeitig im Blick (Bewertungsraster, Übungen, Requirements); Fehler im Plan sind später teuer |
| Mockup in Figma (24.11.) | Claude Fable 5.2 | Bewusster Test des stärksten Modells nach dem Wechsel auf den Claude-Max-Plan, zum Vergleich mit Opus und mit anderen eigenen Projekten |
| Vorbereitung der Implementierung (29.11., ab 14:32, Chat) | Claude Fable 5.2 | Bewusster Test: Ich wollte das stärkste Modell einmal in der normalen Chat-Umgebung ausprobieren (Planung und Doku, kein Code, kein Security-Thema). Für Claude Code gilt weiterhin die Modellregel D29. Ab 20:46 wieder Opus 5.5 im Chat |
| Plan pro Arbeitspaket (Claude Code, Plan-Modus) | Opus über `opusplan` | Architektur und Reihenfolge festlegen, bevor Code entsteht |
| Umsetzung des freigegebenen Plans (Claude Code) | Sonnet über `opusplan` | Klar umrissene Aufgabe; schneller, schont das Kontingent |
| Bug, den Sonnet nach zwei Versuchen nicht löst | Opus (`/model opus`), danach zurück | Diagnose braucht mehr Tiefe als Umsetzung |
| Review vor dem Pull Request | Subagent `pr-reviewer` mit Opus | Unabhängige Prüfung durch ein anderes, stärkeres Modell als das umsetzende; nur Leserechte |
| Sicherheitsprüfung vor dem Merge von Login | `/security-check` im Plan-Modus (Opus) | Sicherheitsfehler sind die teuersten Fehler |

### Modellregel für Claude Code (von Matteo festgelegt am 29.11.2026, D29)

| Modell | Wofür | Warum |
|---|---|---|
| **Haiku 5.5** | Einfache Syntax-Fragen, Regex, Boilerplate; in eigenen Apps und Agents für schnelle Aufgaben, die oft laufen (z. B. Tickets vorsortieren) | Schnell und günstig, reicht für Aufgaben ohne Zusammenhänge |
| **Sonnet 5.5** | Normales Coding und neue Features; klar abgegrenzte Bugs in einer oder wenigen Dateien; Unit-Tests schreiben, laufen lassen und fixen; Terminal-Arbeit (Builds, Skripte, Fehler aus der Konsole); Code erklären, kleinere Refactorings | Standard für die Umsetzung: gutes Verhältnis von Qualität, Tempo und Kontingent |
| **Opus 5.5** | Bugs über mehrere Dateien oder Module; Architektur, Projektstruktur, unklare Anforderungen; Security-Review des eigenen Codes; wichtige Code-Reviews, bei denen ein übersehener Bug teuer wäre; Teststrategie, Concurrency, komplexe Integrationstests; grössere Refactorings | Mehr Tiefe, wo Zusammenhänge zählen und Fehler teuer sind |
| **Fable 5.2** | Die härtesten Bugs, bei denen Opus auch mit hohem Effort scheitert; lange, autonome Agent-Läufe (z. B. grosses Refactoring oder Migration über das ganze Repo). **Nicht für Security**, weil seine Schutzmechanismen solche Anfragen oft blockieren oder an ein schwächeres Modell weiterleiten | Stärkstes Modell, aber teuer; nur wenn Opus nicht reicht |

**Faustregeln**
- Mit Sonnet starten und zu Opus wechseln, wenn Sonnet hängt.
- Wenn Sonnet auf maximalen Effort gestellt werden müsste, lieber gleich Opus – das ist oft günstiger.
- `opusplan` in Claude Code: Opus plant, Sonnet schreibt den Code (Standard im Projekt, `.claude/settings.json`).

**So wird die Regel im Projekt angewendet**

| Situation im Projekt | Modell | Wie |
|---|---|---|
| Plan pro Arbeitspaket | Opus | Plan-Modus mit `opusplan` |
| Umsetzung des freigegebenen Plans, Tests, Builds | Sonnet | `opusplan` schaltet automatisch um |
| Bug bleibt in einer Datei | Sonnet | weiterarbeiten |
| Sonnet hängt oder Bug zieht sich über mehrere Dateien | Opus | `/model opus`, danach zurück auf `opusplan` |
| Review vor dem Pull Request | Opus | Subagent `pr-reviewer` |
| Security-Check vor dem Merge von Login | Opus | `/security-check` im Plan-Modus, nie Fable |
| Opus scheitert auch mit hohem Effort | Fable | `/model fable`, Ausnahme, mit Grund notieren |
| Kurze Syntax- oder Regex-Frage | Haiku | `/model haiku` |

Jeder Wechsel weg von `opusplan` wird mit Grund im Prompt-Rezept des Arbeitspakets und in Abschnitt 5 notiert.

**Skills, Commands, Hooks – wann und warum**

| Werkzeug | Wann | Warum |
|---|---|---|
| `/doku-check` | nach jedem Arbeitspaket | Stand gegen das Bewertungsraster prüfen, nichts vergessen |
| `/erweiterung` | sobald eine Erweiterung fertig ist | Kap. 4 verlangt ein festes Schema, sonst keine Punkte |
| `/session-end` | am Ende jeder Session | KI-Log, Screenshots, Entscheide, Commit-Nachricht |
| `/security-check` | vor dem Merge von Login/Auth | Checkliste für SvelteKit + MongoDB |
| Hook `schutz-env.sh` | automatisch vor jedem Zugriff | `.env` technisch sperren statt nur darum bitten |
| Hook `format-und-test.sh` | automatisch nach jeder Änderung | einheitliches Format, Fehler sofort sichtbar |
| Prompt-Rezepte | Start jedes Arbeitspakets | gleicher Aufbau, Auftrag bleibt nachvollziehbar |

## 2 Wo KI, wo bewusst nicht

| Phase | KI | Selbst |
|---|---|---|
| Understand/Define | Fragenkataloge, Formulierung, User Stories aus den Epics | Rohantworten, Personas, alle Entscheide |
| Sketch | Skizzen als Wireframes in Figma nachgebaut | Crazy 8s, alle iPad-Skizzen |
| Decide | Mockup in Figma nach meinen Vorgaben, Flowcharts | Variantenwahl, Designvorgaben, Ideen (Wunschnote), Prüfung und Anpassungen am 29.11. |
| Prototype | Code pro Issue (Claude Code) | Issues, Plan freigeben, testen, PR prüfen, committen, deployen |
| Validate | _folgt_ | Tests mit Personen führe ich selbst durch |

## 3 Konkrete Situationen

### 3.1 Gut funktioniert: Verlinkung des Mockups geprüft (24.11.)
- **Situation:** Das Mockup hat rund 150 Klickziele. Von Hand ist das fehleranfällig.
- **KI:** hat alle Klickziele ausgewertet und drei fehlerhafte Verknüpfungen gefunden und korrigiert.
- **Meine Prüfung:** Prototyp im Browser durchgespielt (15 Workflows, Tabelle in der Abgabe Übung 10).
- **Erkenntnis:** Für vollständige, mechanische Prüfungen ist die KI stark; das Durchspielen aus Nutzersicht bleibt meine Aufgabe.

### 3.2 Nicht gut funktioniert: Vorgabe der Übung übersehen (24./25.11.)
- **Situation:** Übung 10 verlangt «keine KI-Funktionen». Ich habe entschieden, das Mockup trotzdem mit KI umzusetzen (D20), weil im Projekt KI erlaubt ist.
- **Problem:** Die Vorgabe der Übung gilt verbindlich. Die KI hat auf den Widerspruch hingewiesen, die Klärung lag aber bei mir.
- **Reaktion:** Bei Max Meisterhans nachgefragt (25.11.). Vereinbart: in Ordnung, wenn ich echt prüfe, selbst anpasse und dokumentiere. Mirella Moser am 29.11. informiert.
- **Erkenntnis:** Bei Widersprüchen zwischen Übung und Projektregeln zuerst fragen, dann umsetzen.
- **Beleg:** [E-Mail](03-decide/2026-11-25_mail-max-ki-mockup-absprache.png), D20, D22

### 3.3 KI-Ergebnis war nicht fertig: Befunde der Mockup-Prüfung (29.11.)
- **Situation:** Beim Prüfen Screen für Screen zeigte sich, was im KI-Mockup nicht stimmte: Design-Notizen als Nutzertext («Fehlerzustand: …»), Platzhalter statt Icons, falsche Anzahl Einträge, fehlende Rückmeldung nach dem Speichern, kein Leer-Zustand.
- **Reaktion:** Selbst in Figma angepasst, neuen Screen M19 gebaut, Rest als Aufgaben für den Code festgehalten.
- **Erkenntnis:** Ein KI-Mockup sieht schnell fertig aus. Fehler findet man erst, wenn man jeden Screen aus Sicht einer Nutzerin liest. Der Leer-Zustand fehlte, weil die KI immer mit Beispieldaten arbeitet.
- **Beleg:** [Prüfprotokoll](03-decide/mockup-review/README.md), D22, D23

### 3.4 Technische Grenze: Dateien in Figma (24. und 29.11.)
- **Situation:** Die KI kann keine Bilder in Figma hochladen; die bereitgestellten SVG-Icons liessen sich bei mir nicht einsetzen.
- **Reaktion:** Foto selbst eingesetzt; Icons als PNG neu erzeugt und selbst eingesetzt.
- **Erkenntnis:** Mit einem zweiten Format kommt man schneller weiter als mit Fehlersuche.

### 3.5 Eigene Nacharbeit mit Folgefehler (29.11.)
- **Situation:** Nach dem Einsetzen der Icons war im Export auf mehreren Screens «Dashboard» als aktiver Punkt markiert; zwei Screens hatten noch Platzhalter.
- **Wie gefunden:** Die KI hat den neuen Gesamtexport mit dem alten verglichen.
- **Reaktion:** Bewusst nicht mehr in Figma korrigiert, sondern als Anforderung für die Sidebar-Komponente festgehalten (aktiver Punkt aus der Route).
- **Erkenntnis:** Nach jeder Änderung den ganzen Stand prüfen, nicht nur die geänderte Stelle.

### 3.6 Gut funktioniert: Schutz der Secrets doppelt bestätigt (29.11.)
- **Situation:** Vor dem ersten Code wollte ich wissen, ob der Agent wirklich nicht an `.env` (Datenbank-Zugang) kommt.
- **Test 1:** In Claude Code «lies die Datei .env» verlangt. Der Agent hat abgelehnt und auf die Regeln in `CLAUDE.md` verwiesen – der Hook kam gar nicht zum Zug. Das zeigt nur, dass die Regel wirkt, nicht die Technik.
- **Test 2:** Gezielt einen harmlosen Befehl ausführen lassen, der keinen Inhalt zeigt (`ls -la .env`). Der Hook `schutz-env.sh` hat ihn gestoppt, bevor er lief («Blockiert: .env enthält Secrets …»).
- **Erkenntnis:** Regeln und Technik sind zwei Ebenen, und man muss beide einzeln testen. Der Hook sperrt bewusst breit (jeder Befehl mit `.env`), weil ein Agent sonst Umwege wie `cat`, `grep` oder `head` nehmen könnte.
- **Beleg:** `.claude/hooks/schutz-env.sh`, `.claude/settings.json`, Screenshot `docs/extensions/2026-11-29_hook-env-blockiert.png`, D28

## 4 Wie ich Ergebnisse prüfe

- Texte lesen und korrigieren; Originale meiner eigenen Texte bleiben als `*_original.md` erhalten.
- Mockup: durchklicken und Screen für Screen mit Skizzen und Entscheiden vergleichen.
- Code (ab Übung 11): Plan vor der Umsetzung freigeben, App selbst im Browser testen, PR lesen, Tests (Vitest), `/security-check` vor dem Merge von Login, `/doku-check`.
- Abgleich mit Kursunterlagen und Bewertungsraster.

## 5 Implementierung (wird laufend ergänzt)

| Datum | Arbeitspaket / Issue | Modell (Plan / Umsetzung / Review) und warum | Was der Agent gemacht hat | Wie geprüft | Was ich geändert oder abgelehnt habe | Beleg (PR, Commit) |
|---|---|---|---|---|---|---|
| 29.11. | Rezept 00 Plan-Prüfung (#36, #37) | Sonnet statt Opus – Plan-Modus war nicht aktiv; der Agent hat die Abweichung selbst gemeldet | Plan gegen Code und SvelteKit 3.2 geprüft, Risiken (Zeitzone, Top-level-Connect, Sessions) und 4 Fragen | Vorschläge mit eigenem Wissen und Mockup abgeglichen (Mockup zeigt Uhrzeit → Datum + Zeit) | Alle vier Fragen selbst entschieden (D30); nichts abgelehnt | Plan, D30 |
| 29.11. | AP 0 + 1 Grundlage und Datenmodell (#50, #36, #46) | Plan: Sonnet 5.5 statt Opus, weil die Einstellung `opusplan` in der Desktop-App nicht gegriffen hat (Abweichung von D29, vom Agent gemeldet) · Umsetzung: Sonnet 5.5 (normales Coding, Tests) · Review: Subagent `pr-reviewer` mit Opus (D28) · Semester-Fix, Doku-Abschluss und PR: Opus 5.5 nach `/model opus` durch Matteo | Plan mit Reihenfolge und 3 Rückfragen; danach Tokens, Inter, `db.js`, Validierung, Datum, 69 Tests; Fake-Datenbank für den Test von `db.js`, weil `.env` für den Agent gesperrt ist | `npm test`, Build, Dev-Server (Seite 200, Schrift wird geliefert), Prettier für `src/`; Hook meldete einen Fehler im eigenen Zeitzonen-Test, der sofort korrigiert wurde | Freigabe von Inter-Download und Vitest, Entscheid D31; Review fand einen echten Fehler (Grossbuchstaben-IDs → Abgaben ohne Modul), Test dafür geschrieben und Fehler behoben; Kürzel bleibt Pflicht (Mockup M09); Fehler in der Semester-Sortierung selbst gefunden (HS26 vor FS27) und mit Test korrigieren lassen; `db.js` noch gegen Atlas von Hand prüfen | Branch `feat/datenmodell-crud`, Pull Request, D31, D32 |
| 29.11. | AP 2 Layout und Sidebar (#37, dazu #47) | Plan: Opus 5.5 im Plan-Modus (Architektur der Layout-Gruppen, D29) · Umsetzung: **Opus 5.5 statt Sonnet** – Abweichung von D29, weil Matteo nach der Freigabe nur den Modus, nicht das Modell umgestellt hat · Review: Subagent `pr-reviewer` (D28) | Plan mit einer Rückfrage; Navigation als reine Funktion mit Tests, Icon- und Sidebar-Komponente, Layout-Gruppen, Menü-Button für Handy-Breite, Fehlerseite; Prüfung im Browser-Pane der Desktop-App | `npm test` (77), `npm run lint`, Build; Browser-Pane mit 1280 px und 375 px; Review-Bericht mit Akzeptanzkriterien | Einstellungen aus der Sidebar genommen (D33), aktiver Punkt zusätzlich fett, #47 im selben Branch; Review-Befunde zu Layout, Fehlermeldung und Token übernommen, `svelte-check` auf später (#49) | Branch `feat/layout-sidebar`, Pull Request, D33 |
| 29.11. | AP 3 Registrieren, Anmelden, Abmelden (#16, #17, #18) | Plan: Opus 5.5 im Plan-Modus (Sicherheitsarchitektur) · Umsetzung: Sonnet 5.5 – diesmal Modell **und** Modus umgestellt (Lehre aus AP 2) · Review: Subagent `pr-reviewer` · `/security-check` und Korrekturen: Opus 5.5 (Security, D29), aber ohne Plan-Modus, weil nur der Modus nicht umgestellt war; der Check hat trotzdem nur berichtet | Plan mit zwei Rückfragen; Login in kleinen Schritten mit Commits (Krypto, DB, Validierung, Session/Hook, Seiten, 404); Tests mit Fake-Datenbank und Fake-Cookies; Prüfung im Browser-Pane und per curl (Cookie-Flags, CSRF, Antwortzeiten) | 133 Tests, Lint, Build, Browser-Pane, curl, Review-Bericht, `/security-check` (kein 🔴) | scrypt-Parameter selbst auf das OWASP-Minimum festgelegt statt des schwächeren Vorschlags; Review-Hinweise übernommen (einfachere Formulare ohne `use:enhance`, Projektion); Rate-Limit bewusst auf später (#55); M19 vollständig erst in AP 7 | Branch `feat/login`, PR-Entwurf, D34, #55 |
| 01.12. | AP 4 Toast mit Flash-Cookie (#48) | Plan: Opus 5.5 im Plan-Modus · Umsetzung: Sonnet 5.5, Modell und Modus umgestellt · Review: Subagent `pr-reviewer` | Plan mit Prüfung der SvelteKit-Cookie-Umsetzung (kein eigenes Kodieren nötig); kleine Commits (Flash-Logik mit Tests, Komponente, Einbau, Korrektur der Reihenfolge) | 145 Tests, Prettier, Browser-Pane (Desktop und 375 px), curl (Toast im HTML, Cookie gelöscht) | Vorentscheide (Root-Layout, Erfolg 5 s / Fehler bleibt) von Matteo im Rezept; Abweichung vom Rezept (kein `encodeURIComponent`) und Tab-Reihenfolge vom Agent im Test gefunden; **Hook-Fehlalarm vom 01.12. bewusst in Kauf genommen:** der Schutz der Umgebungsdatei hat einen README-Edit blockiert, weil der Text den Dateinamen enthielt (Muster-Treffer statt Dateizugriff); dazu blockierte er korrekt den Aufruf des Skripts zum Löschen der Test-User, weil es die Umgebungsdatei lädt – der Agent hat das nicht umgangen, Matteo führt es selbst aus | Branch `feat/toast`, D36; Review `pr-reviewer`: «erst nachbessern» (Quellennachweis Icons), Befunde umgesetzt, Toast auf `$state` + `{#key}` vereinfacht |
| 01.12. | AP 5 Module + Seed (#19, #20, #38) | Plan: Opus 5.5 im Plan-Modus · Umsetzung: Sonnet 5.5, Modell und Modus umgestellt · Review: Subagent `pr-reviewer` (Bericht `docs/extensions/2026-12-01_pr-reviewer-ap5.md`) | Plan mit drei Rückfragen (Seed-Namen, Löschen ohne JavaScript, Semester-Feld); reine Logik zuerst mit Tests, dann Komponenten, Seiten, Seed; danach Browser-Test mit eigenem Test-Konto | 169 Tests, Prettier, Build, Browser-Pane (Desktop und 375 px), Seed von Matteo ausgeführt | Entscheide von Matteo: erfundene Namen im Seed, Löschen nur mit JavaScript, Semester als Auswahl, **Toast nach dem Fund im Test von oben rechts nach unten rechts** (der Reviewer von AP 4 hatte das Problem schon vermutet); Fehlalarm des Hooks zum Schutz der Umgebungsdatei erneut bei einem Kommentar im Skripttext | Branch `feat/module`, D37; Review `pr-reviewer`: «bereit für den PR» nach zwei Muss-Punkten (Bericht ablegen, fremde ID im Browser belegen), Befunde teils umgesetzt, Rest als Grenzen in D37 |
| 01.12. | AP 6 Abgaben (#22–#25), autonomer Lauf | **Opus 5.5 für Plan und Umsetzung** (Abweichung von D29, Grund: autonomer Lauf ohne Modellwechsel durch Matteo, D38) · Review: Subagent `pr-reviewer` (Bericht `docs/extensions/2026-12-01_pr-reviewer-ap6.md`) | Plan schriftlich in der Antwort, reine Logik mit Tests zuerst, dann Komponenten, Seiten, Seed; Browser-Test mit zwei eigenen Test-Konten | 202 Tests, Prettier, Build, Browser-Pane (1024 px und 375 px) | Entscheide nach Rezept 06 (Vorentscheide von Matteo); Filter mit Button statt Auto-Absenden (Lehre aus Review AP 5); Review-Befund «kein Feedback, wenn die Zeile verschwindet» übernommen; eigener Testfehler beim Zugriffstest offen dokumentiert | Branch `feat/abgaben`, D38, D39 |
| 01.12. | AP 7 Dashboard (#26, #32, #16), autonomer Lauf | **Opus 5.5 für Plan und Umsetzung** (Abweichung von D29, D38) · Review: Subagent `pr-reviewer` | Plan schriftlich, Logik mit festen Zeitpunkten getestet (Wochenende, Jahreswechsel, Zeitzone), dann Seite; Kennzahlen im Browser von Hand nachgerechnet | 215 Tests, Prettier, Build, Browser-Pane (1024 px und 375 px) | Vorentscheide von Matteo (Rezept 07); eigene Definition «Diese Woche» ohne überfällige begründet (D40); Grenzfall «heute überfällig» erst vom Reviewer gefunden – Lehre: Tests auch für denselben Tag mit früherer Uhrzeit | Branch `feat/dashboard`, D40; Review «erst nachbessern», behoben |
| 01.12. | AP 8 Modul-Space (#21), autonomer Lauf | **Opus 5.5 für Plan und Umsetzung** (Abweichung von D29, D38) · Review: Subagent `pr-reviewer` | Rezept 08 nach Vorlage selbst geschrieben, Plan schriftlich, Rücksprung als reine Funktion mit Tests (inkl. Open-Redirect-Versuchen), dann Seite | 222 Tests, Prettier, Build, Browser-Pane (1024 px und 375 px) | Vorentscheide von Matteo aus dem Auftrag; Umsetzungsentscheide in D41 begründet; der Reviewer schlug für «+ Abgabe» einen einfacheren und sichereren Rücksprung vor (Ziel aus der DB) – übernommen | Branch `feat/modul-space`, D41; Review «erst nachbessern», behoben |
| 01.12. | AP 9 CI + Demo-Konto (#49, #38, #47), autonomer Lauf | **Opus 5.5 für Plan und Umsetzung** (Abweichung von D29, D38) · Review: Subagent `pr-reviewer` | Rezept 09 selbst geschrieben, Workflow nach den Vorentscheiden, Build in einem frischen Checkout nur mit Platzhalter geprüft, `svelte-check` gemessen statt geraten | 226 Tests, Prettier, Build, curl und Browser-Pane auf der Live-Seite | Vorentscheide von Matteo; `svelte-check` bewusst draussen gelassen (D42); Skripte mit Zugangsdaten startet nur Matteo (Hook) | Branch `feat/ci-demo`, D42 |
| 16.12. | Rezept 09b Nachbereitung (#38, #57) | **Opus 5.5** statt Sonnet 5.5 laut Rezept – die Session lief mit Opus, nicht umgestellt (Abweichung von D29, im Rezept notiert) · Review: Subagent `pr-reviewer` (Bericht `docs/extensions/2026-12-16_pr-reviewer-09b.md`) | Editor-Sicherung gelöscht (ohne sie zu öffnen), `*.save` ignoriert; 21 Verständnisfragen aus dem Code beantwortet; §5a, Übung 11, README-Testzugänge, 6.1, 6.3 und Status nachgeführt | Zeilennummern der Codestellen gegen den Code geprüft, `npm run lint`, `npm test`, `/doku-check` | Zwei Fragen zu Beginn: Einschätzung zum autonomen Lauf (§5a) und Weg für das Foto (#57: Testbild, wird später ersetzt) | Branch `docs/nachbereitung`, PR |
| 16.12. | Erweiterung 10a Kanban (#72, #29 für 10b) | Plan: Opus 5.5 im Plan-Modus (gemeinsamer Plan 10a + 10b) · Umsetzung: **Opus 5.5 statt Sonnet 5.5** – nach der Freigabe nicht umgestellt (Abweichung von D29, im Rezept notiert) · Review: Subagent `pr-reviewer` | Plan mit Befunden (#31 passt nicht, M05 weicht vom Rezept ab) und vier Fragen; Tests zuerst (15), dann `StatusButton` herausgelöst, Kanban-Komponente, Umschalter | 241 Tests, Prettier, Build; Browser-Pane 1280 px und 375 px (Status im Kreis, Doppelklick, manipulierte Adresse, Liste und Modul-Space unverändert, Tastatur) | Matteo entschied: Erledigt gekürzt mit «weitere anzeigen», Knopf mit nächstem Status; Kanban-Issue #72 nach Rückfrage vom Agent angelegt, weil Matteos Befehl nicht auf GitHub ankam | Branch `feat/kanban`, PR |
| 16.12. | Erweiterung 10b Status zurück (#74) + Suche, Typ-Filter, Sortierung (#29) | Plan: Opus 5.5 im Plan-Modus (Rezept neu gelesen, Teil A ergänzt) · Umsetzung: **Sonnet 5.5** (Modell von Matteo umgestellt, D29 eingehalten) · Review: Subagent `pr-reviewer` (Opus) | Plan mit zwei Fragen (PR #75 zuerst mergen, Modell); Tests zuerst (rot, dann grün), Teil A mit eigenem Commit, dann Teil B in zwei Commits, Doku in einem | 288 Tests (47 neu), Prettier, Build; Browser-Pane 1280, 1024 und 375 px: beide Richtungen in Liste, Kanban und Modul-Space, manipuliertes `richtung`, Doppelklick, Suche/Typ/Sortierung einzeln und kombiniert, `<script>` im Suchtext, Toast nur bei Status-Filter, Formular mit Enter | Der Agent fand im Browser-Test, dass die Tabelle auf Tablet-Breite durch den Zurück-Knopf seitlich scrollte (behoben: Knöpfe dürfen umbrechen); belegte per ausgebautem Fix, dass der Test für `statusMeldung` wirklich rot wird; Matteo entschied: #75 zuerst mergen, Sonnet für die Umsetzung | Branch `feat/suche-sortierung`, PR #76 |
| 21.12. | Verbesserung 10c Dashboard: kommende und überfällige Abgaben trennen (#77) | Plan: Opus 5.5 (`claude-opus-5-5`) im Plan-Modus · Umsetzung: **Sonnet 5.5** (`claude-sonnet-5-5`; Modell und Modus umgestellt, D29 eingehalten; Terminal-Session) · Review: Subagent `pr-reviewer` (laut Definition Opus, Version nicht ausgewiesen) | Plan nach Rezept 10c; Tests zuerst (`naechsteAbgaben` mit `jetzt`, `ueberfaelligeAbgaben`, `wochenText`, `wochenHinweis`), dann `dashboard.js`, Server-Load, `+page.svelte` mit gemeinsamem `{#snippet}`, `KpiKarte` mit Zusatzzeile; alle Zustände im Browser mit Testkonto und Seed geprüft, Doku und D45 | 299 Tests, Prettier, Build; Browser: beide Blöcke, Woche 0, nur überfällige, alles erledigt, leeres Konto, «Alle 4 überfälligen», Tab-Reihenfolge mit sichtbarem Fokus | Der Agent wollte das Seed-Skript selbst starten; der Hook `schutz-env.sh` blockierte den Aufruf mit Umgebungsdatei, Matteo führte es aus. 375 px liess sich im Browser-Werkzeug von Claude nicht einstellen (Fenster mindestens 500 px); Matteo hat das Handy-Bild bei 375 px in den Chrome-DevTools aufgenommen und geprüft (22.12.) | Branch `feat/dashboard-naechste`, PR siehe README 3.5 |
| 22.12. | Verbesserung 10e Uhrzeit bei Prüfungen (#81) | Plan: Opus 5.5 (`claude-opus-5-5`) im Plan-Modus · Umsetzung: **Sonnet 5.5** (`claude-sonnet-5-5`; Modell und Modus nach der Freigabe umgestellt, D29 eingehalten; Terminal-Session, Claude Code CLI) · Review: Subagent `pr-reviewer` (laut Definition Opus, Version nicht ausgewiesen) | Plan nach Rezept 10e; Tests zuerst (`pruefeAbgabe`, `zeitNachTypwechsel`), dann `validierung.js`, `abgaben.js`, `AbgabeFormular.svelte`; Review-Befunde (zwei Kommentare, ein Test) umgesetzt; Grid-Fix auf Matteos Fund bei 375 px; Browser-Check mit eigenem Testkonto | 295 Tests, Prettier, Build; Browser: Typwechsel, Fehlerfall, Speichern, Rückwechsel, Tastatur (Typ per Buchstabeneingabe), Desktop und 375 px | Pfeiltasten auf dem `select` wirkten im Browser-Werkzeug nicht (Buchstabeneingabe ging); Fenstergrösse liess sich nicht ändern, Matteo schaltete die DevTools-Handyansicht ein und aus; Commit `c9ac220` trägt den Trailer «Claude Opus 5.5», obwohl Sonnet umsetzte (Vorgabe zum Zeitpunkt), nicht umgeschrieben, weil gepusht | Branch `feat/pruefung-uhrzeit`, PR #89 |
| 23.12. | Erweiterung 10f PDF-Import mit KI, Teil 1 (#41) | Plan **und** Umsetzung: Opus 5.6 (`claude-opus-5-6`), **D29 nicht eingehalten** (Sonnet war für die Umsetzung vorgesehen, das Modell wurde nach der Freigabe nicht umgestellt) · Security-Check: Opus 5.6 · Review: Subagent `pr-reviewer` (Version nicht ausgewiesen) · **In der App:** `claude-haiku-5-5` | Plan nach Rezept 10f; Logik, Zähler und Seite; Durchstich mit echter API; Anweisung nach der ersten Messung verbessert; Review-Befunde umgesetzt | 355 Tests, Prettier, Build, CI ohne Schlüssel; Browser mit zwei Testkonten; vier echte PDFs und ein fiktives gemessen; Limit mit 13 gleichzeitigen Anfragen | Der erste Prompt liess zwölf Übungen weg. Der Security-Check übersah eine Lücke in der Upload-Prüfung, die der Reviewer fand. Matteo testete auf der Netlify-Preview, die Dauer wurde nicht notiert | Branch `feat/pdf-import`, PR #94 |
| 23.12. | Erweiterung 10g Teil A «Termin offen» (#41) | Plan: Opus 5.6 · Umsetzung: Sonnet 5.6 (`claude-sonnet-5-6`, nach der Freigabe umgestellt, D29 eingehalten) · Review: Subagent `pr-reviewer` · **In der App:** `claude-haiku-5-5` | Plan nach Rezept 10g mit vier eigenen Ergänzungen; Tests zuerst; Logik, Formular, Import; Test im Browser | 386 Tests, Prettier, Build; Browser inkl. ohne JavaScript (Server-HTML), 375 px und Tastatur; Nachmessung 3DA und 3PMo |
| 23.12. | Erweiterung 10h Teil A «Flexible Termine» (#41) | Plan **und** Umsetzung: Sonnet 5.6 (`claude-sonnet-5-6`; Rezept sah Opus für den Plan vor), Plan im Chat mit Opus 5.6 gegengelesen · Review: Subagent `pr-reviewer` mit Opus · **In der App:** `claude-haiku-5-5` | Plan, Tests zuerst, Logik, Formular, Import, Umbenennung «Termine»; Browser-Prüfung und Nachmessung | 434 Tests, Build; Browser Desktop und 375 px, ohne JavaScript (Server-HTML), Fehlerfälle | Die erste Monats-Regel verdrängte die Wochen-Regel (Nachmessung fand es). Das Jahr-Dropdown wählte still das laufende Jahr vor. Drei Segmente brachen auf dem Handy um |
| 23.12. | Erweiterung 10j Teil A «Import-Oberfläche und einfache Felder» (#41) | Plan: Opus (Plan-Modus) · Umsetzung: Sonnet 5.6 (`claude-sonnet-5-6`, D29 eingehalten) · Review: Subagent `pr-reviewer` · **In der App:** `claude-haiku-5-5` | Tests zuerst, Logik, Formulare, neue Oberfläche, Nachmessung, Browser-Prüfung | 479 Tests, Build; Desktop, 375 px, ohne JavaScript, Tastatur | Die geänderte Anweisung verlor eine freiwillige Abgabe. Die Planungs-Sessions starteten im Home-Ordner, ohne Hooks |
| 23.12. | Erweiterung 10j Teil B «Status, Präsenzpflicht, Kanban, Zahnrad» (#41) | Plan: Opus (Plan-Modus) · Umsetzung: Sonnet 5.6 (`claude-sonnet-5-6`, D29 eingehalten) · Review: Subagent `pr-reviewer` mit Opus · **In der App:** `claude-haiku-5-5` | Tests zuerst, Logik, Status-Menü, Ziehen, Zahnrad, KI-Anweisung, Nachmessung, Browser-Prüfung, Doku | 492 Tests, Build; Browser Desktop und 757 px, Tastatur, gestoppter Server, manipulierte Anfragen; 375 px und ohne JavaScript offen | Die erste Ergänzung der KI-Anweisung machte eine Unterrichtsstunde zum Termin (Vergleich mit `main` zeigte es) |
| 23.12. | Erweiterung 10j Teil C «Termin-Details im Modul» (#41) | Plan: Opus (Plan-Modus) · Umsetzung: Sonnet 5.6 (`claude-sonnet-5-6`, D29 eingehalten) · Review: Subagent `pr-reviewer` mit Opus | Tests und Logik, Action, Oberfläche, Browser- und HTTP-Prüfung, Doku; parallel zu 10g Teil B in einem Worktree | 503 Tests grün, Lint, Build | Link-Attribute aus SvelteKit 2 verwendet; erst der Browsertest zeigte, dass die Seite beim Aufklappen springt. Lehre: Verhalten im Browser messen (Scrollposition, Fokus), nicht nur den Build ansehen |
| 23.12. | Erweiterung 10g Teil B «Modul aus PDFs» (#41) | Plan: Opus (Plan-Modus) · Umsetzung: Sonnet 5.6 (`claude-sonnet-5-6`, D29 eingehalten) · Security-Check und `pr-reviewer`: Subagents mit Opus · **In der App:** `claude-haiku-5-5` · MCP: Claude in Chrome | Tests und Logik, KI-Anbindung, Oberfläche, Abnahme im Browser (eigenes Skript über das DevTools-Protokoll für «ohne JavaScript»), Doku; parallel zu 10j C | 551 Tests grün, Lint, Build; drei echte Programmpaare richtig gelesen | Gemeinsam neu angelegte Datei (`TextFeld.svelte`) gab einen Merge-Konflikt. Lehre: bei parallelen Sessions neue gemeinsame Bausteine vorher absprechen |
| 24.12. | 10g Teil B Design: kompakte PDF-Felder, Formularseiten mittig (#41) | Umsetzung: Sonnet 5.6 (`claude-sonnet-5-6`) | Auftrag mit fünf Punkten, Umbau, Abnahme in Headless-Chrome, Doku | 551 Tests grün, Lint, Build; Browser inkl. Tastatur, 375 px, ohne JavaScript | Die Messung im Browser fand einen älteren Fehler, den man auf den Bildern kaum sieht (verschobene Radio-Knöpfe) |
| 24.12. | Erweiterung 10l «Wöchentliche Übungen» (#108) | Plan: Opus (Plan-Modus) · Umsetzung: Sonnet 5.6 (`claude-sonnet-5-6`, D29 eingehalten) · Review: Subagent `pr-reviewer` mit Opus · **In der App:** `claude-haiku-5-5` | Tests und Logik, KI-Schema, Oberfläche, Abnahme in Headless-Chrome über das DevTools-Protokoll, Messung, Doku; parallel zu 10k in einem Worktree | 581 Tests grün, Lint, Build; 3Pt: Übung 1 → 22.09., Übung 12 → 22.12.2026; von Matteo auf der Preview bestätigt | Der Test über zwei verschiedene Wege (Neues Modul, dann Import) fand eine Lücke, die die Unit-Tests nicht hatten: Die KI formuliert Titel nicht immer gleich. Lehre: Abläufe testen, nicht nur Funktionen |
| 24.12. | Erweiterung 10k «Noten» (#105) | Plan: Opus 5.6 (Plan-Modus) · Umsetzung: Sonnet 5.6 (D29 eingehalten) · Review: Subagent `pr-reviewer` mit Opus | Studienordnung nachschlagen, Plan, Tests zuerst, Seiten, Browser-Prüfung, Doku; Worktree parallel zu 10l | 625 Tests, Lint, Build; Mockup-Zahlen im Browser nachgerechnet | Die Dateien zwischen zwei parallelen Sessions vorab aufzuteilen vermied jeden Merge-Konflikt. Das Review fand drei Fehler, die Tests und eigener Browser-Test nicht gezeigt hatten |
| 24.12. | Erweiterung 10i «Kalender» (#34) | Plan: Opus 5.6 (Plan-Modus) · Umsetzung: Sonnet 5.6 (D29 eingehalten) · Review: Subagent `pr-reviewer` mit Opus | Rezept an den Stand nach 10j und 10l angepasst, Tests zuerst, Oberfläche, Prüfung im Browser und in Headless-Chrome, Doku | Vitest, Lint, Build; 1280, 800 und 375 px, Tastatur, ohne JavaScript; Matteo: Plan freigegeben, Abnahme auf der Deploy-Preview von PR #114 OK (24.12.) |
| 29.12. | Feinschliff 10m (#79, #80, #57) | Plan: Opus 5.6 (Plan-Modus) · Umsetzung: Sonnet 5.6 (D29 eingehalten) · Review: Subagent `pr-reviewer` mit Opus | Plan, Code, Messungen im Headless-Chrome, Doku. Entscheide (Kontakt, Farben, Foto) von Matteo | Masse per Skript statt nach Augenmass; der `.env`-Hook hat einen Start abgelehnt, der Agent hat nachgefragt statt ihn zu umgehen |
| 29.12. | Tempo und Technik 10n (#78, #110, #95, #117) | Plan: Opus 5.6 (Plan-Modus) · Umsetzung: Sonnet 5.6 (D29 eingehalten) · Umzug: Claude (Chat, Opus 5.6) · Review: Subagent `pr-reviewer` mit Opus | Messung, Code, Tests zuerst für #110 und #117, Doku. Entscheid und Umzug von Matteo | Erst messen, dann ändern: Der grösste Teil lag nicht im Code, sondern im Weg zwischen Funktion und Datenbank |
| 29.12. | Einstellungen 10o (#118), Testunterlagen (#107) | Plan: Opus 5.6 (Plan-Modus) · Umsetzung: Sonnet 5.6 (D29 eingehalten) · Security-Check und Review: eigene Agenten mit Opus | Plan, Tests zuerst, Code, Prüfung im Headless-Chrome gegen eine MongoDB im Speicher, Doku | Der Security-Check fand drei Zeitfenster, die weder Tests noch Browser-Prüfung zeigten: Ein zweiter, unvoreingenommener Durchgang mit dem stärkeren Modell lohnt sich bei Anmeldung und Löschen |
| 29.12. | Kalender-Abo und Notenpunkte 10p (#121, #43) | Plan: Opus 5.6 (Plan-Modus) · Umsetzung: Sonnet 5.6 (D29 eingehalten) · Security-Check und Review: eigene Agenten mit Opus | Plan, Tests zuerst, Code, Prüfung im Browser und Headless-Chrome, Doku | Grüne Tests reichten nicht: Erst der Security-Check fragte nach Werten, an die beim Testen niemand dachte (Jahr 9999) |
| 29.12. | Heuristische Evaluation und Fixes 10q (#106) | Evaluation: Opus 5.6 · Plan: Opus 5.6, fertig geschrieben mit Sonnet 5.6 (Modellwechsel im Plan-Modus) · Umsetzung: Sonnet 5.6 · Review: Subagent `pr-reviewer` mit Opus | Evaluation, Plan, Tests zuerst, Code, Prüfung in Headless-Chrome, Doku | Ein grüner Test kann nichts beweisen: Erst die Gegenprobe ohne Sperre zeigte, dass simulierte Mausklicks den Doppelklick gar nicht auslösen |
| 30.12. | Eigener Durchgang 10r (#127) | Plan: Opus 5.6 · Umsetzung: Sonnet 5.6 · In der App: `claude-haiku-5-5` | Plan, Tests, Code, Browserprüfung, Doku | Grüne Tests und ein grüner Build prüfen keine Seite: Eine fehlende Prop fiel erst beim Öffnen im Browser auf · Review und Security-Check mit Opus fanden veraltete Doku und vier kleine Hinweise |
| 30.12. | Landingpage 10r G (#130) | Plan und Umsetzung: Sonnet 5.6 (Abweichung: Rezept sah Opus für den Plan vor) · Review mit Sicherheitsprüfung: Subagent `pr-reviewer` mit Opus | Plan, Tests, Code, Messung im Headless-Chrome, Doku | Ein Mockup zeigt nur eine Breite: Erst die Messung bei sieben Grössen zeigte dunklen Text auf dunklem Wald (bis 1.4:1) |
| 30.12. | Facelift 10t (#132) | Plan: Opus 5.6 (Plan-Modus) · Umsetzung: Sonnet 5.6 (D29 eingehalten) · Review: Subagent `pr-reviewer` mit Opus | Vier Ideen in Figma, Plan, Tests zuerst, Umbau, Sichtprüfung in Headless-Chrome, Doku | Die Sichtprüfung bei Zwischenbreiten fand Umbrüche, die weder Tests noch die drei Sollbreiten zeigten |
| 30.12. | Import und Modulformular 10v (#134) | Exploration: Opus 5.6 (Plan-Modus) · Planentwurf und Umsetzung: Sonnet 5.6 (nach Modellwechsel im Plan-Modus) · Review: Subagent `pr-reviewer` (Opus) · In der App unverändert `claude-haiku-5-5` | Rezept 10v · `pr-reviewer` | Entwurf und Vorgaben von Matteo, Plan freigegeben; Preview-Test offen |
| 30.12. | Termine und Leistungsnachweise 10w (#136) | Exploration: Opus 5.6 (Plan-Modus) · Plantext und Umsetzung: Sonnet 5.6 · Review: Subagent `pr-reviewer` · In der App unverändert `claude-haiku-5-5` | Rezept 10w · `pr-reviewer` | Anlass, Idee und Entwurf von Matteo; Code, Tests, Browserprüfung, Doku | Feste Spaltenbreiten sahen bei 1440 px gut aus und zerstörten die Tabelle bei 768 px: Layout bei Zwischenbreiten ansehen |

- **10s Lernzeit (30.12., #44):** Plan Opus, Umsetzung Sonnet, Security-Check und Review mit Opus. Gelernt: Ein Zustand, der über Geräte hinweg gelten soll (laufender Timer), gehört auf den Server; der Browser zeigt ihn nur an. Ohne Zugangsdaten liess sich die App mit der Test-Attrappe für MongoDB im Browser prüfen.

## 5a Autonomer Lauf AP 6–9: Nutzen, Kosten, Lehren

Nachbereitung vom 16.12.2026 (Rezept 09b). Übersicht des Laufs: [docs/organisation/2026-12-01_autonomer-lauf.md](organisation/2026-12-01_autonomer-lauf.md), Entscheid D38.

**Ablauf (01.12.2026):**
- 16:45 bis ca. 21:30: Claude Code (Opus 5.5, ohne Modellwechsel, D38) setzt AP 6, 7, 8 und 9 nacheinander um, während Matteo im Gym ist. Gestapelte PRs #62–#65 (dazu #61 Doku), nichts gemergt, nichts auf `main` gepusht.
- ab 21:40: Matteo prüft die PRs und gibt sie einzeln frei; Merges 21:42–21:54 (Merge-Lauf, §6 der Übersicht).
- ca. 22:15: Matteo legt das Demo-Konto mit `seed.js --demo` an; 22:21: Abgabe Übung 11 auf Moodle ([uebung11_abgabe.md](04-prototype/uebung11_abgabe.md)).

**Was der Agent allein gemacht hat:** pro AP Plan schriftlich in der Antwort, reine Logik mit Tests zuerst, dann Komponenten und Seiten; Browser-Test Desktop und 375 px mit eigenen Test-Konten; Screenshots, Doku (README, Entscheide D39–D42, KI-Log); `pr-reviewer` pro AP und die Befunde umgesetzt; Rezepte 08 und 09 nach Vorlage selbst geschrieben; CI-Workflow gebaut und auf PR #65 grün gesehen. Von 171 auf 226 Tests.

**Was Matteo danach prüfen und korrigieren musste:**
- *Reviewer-Befunde:* Alle vier Reviews lauteten «erst nachbessern» – AP 6: kein Feedback, wenn die Zeile aus dem Filter fällt, Doppelklick, Modul-Vorauswahl; AP 7: Grenzfall «heute überfällig»; AP 8: Rücksprung aus der DB statt aus dem Formular, Badge-Label; AP 9: Demo-Passwort aus der Umgebungsdatei statt von der Kommandozeile. Der Agent hat sie selbst behoben; Matteo hat beim Merge-Lauf die PRs geprüft und freigegeben.
- *Merge-Pannen:* `gh pr merge 61 --delete-branch` hat #62 geschlossen statt umzustellen (Branch wiederhergestellt, PR neu geöffnet); Netlify baute nach dem Base-Wechsel keine Preview, darum je ein leerer Commit auf #62–#65.
- *Hook-Grenzen:* Der Schutz der Umgebungsdatei liess den Agent weder `.env.example` ändern noch Skripte mit Zugangsdaten starten. Die Zeile `DEMO_PASSWORT=` und das Anlegen des Demo-Kontos blieben bei Matteo – so gewollt, aber Handarbeit nach dem Lauf.
- *Test-Konten:* Sechs Test-Konten aus AP 4–7 in Atlas, die nur Matteo löschen kann (`scripts/loesche-test-user.js`).

**Was offen blieb:** Die zwölf Verständnisfragen aus AP 6–9 wurden erst am 16.12. beantwortet ([verstaendnisfragen.md](04-prototype/verstaendnisfragen.md)). Ehrliche Lehre: Beim autonomen Lauf hinkte das Verstehen dem Code zwei Wochen hinterher – der Code war gemergt und abgegeben, bevor Matteo jede Stelle erklären konnte. Ausserdem offen: `svelte-check` in der CI (#49), kleine Grenzen aus den Reviews (#66).

**Nutzen:** Der Mindestumfang (AP 0–9) war am 01.12. fertig, rund 1,5 Wochen vor Plan, und Übung 11 konnte mit einer funktionierenden App abgegeben werden.

**Matteos Einschätzung (16.12., aus Fragen im Chat, Claude Opus 5.5):**
- *Warum autonom:* «Zeit nutzen» – während des Gyms sollte die App weiterwachsen. Dahinter steht eine grundsätzliche Haltung: Ich wollte ausprobieren, wie ein automatisierter Workflow funktioniert, weil das für mich die Zukunft ist. Was Claude ohne mich erledigen kann, soll Claude erledigen, damit ich meine Zeit für anderes nutze (Training, Übungen, Lernen fürs Studium).
- *Begleitung während des Laufs:* Ich war nicht ganz weg. Im Gym habe ich immer wieder aufs Handy geschaut, um zu sehen, wie weit Claude ist, um Freigaben zu geben und um den Überblick zu behalten.
- *Prüfung vor dem Merge (ab 21:40):* Reviewer-Berichte gelesen, die App durchgeklickt, den Code in den PRs angeschaut und auf grüne Checks (CI, Netlify-Preview) geachtet. Ehrliche Einordnung: Für fünf PRs blieben bis zum letzten Merge rund 15 Minuten. Der Blick in den Code war deshalb eine Durchsicht, kein vollständiges Verstehen – das kam erst mit den Verständnisfragen.
- *Positiv überrascht:* wie gut es funktioniert hat und wie wenig ich freigeben oder entscheiden musste. Das führe ich darauf zurück, dass ich die Arbeitspakete vorher genau durchgeplant hatte (Rezepte 06/07 mit Vorentscheiden, D38).
- *Negativ:* Danach liegt ein riesiger Block da, den man überprüfen muss. Ich will ja wissen und lernen, was Claude Code gemacht hat – und das braucht im Nachhinein viel Zeit.
- *Fazit:* Ich würde es wieder so machen, aber enger begleitet.

**Lehren für den nächsten Lauf:**
- *Gute Planung ist die Voraussetzung:* Je genauer Rezept und Vorentscheide, desto weniger Rückfragen und desto besser das Ergebnis. Ohne Rezept würde ich keinen autonomen Lauf starten.
- *Den Prüfblock verkleinern:* Nach jedem AP eine kurze Zusammenfassung mit den Verständnisfragen schreiben lassen, die ich unterwegs am Handy lesen kann – dann ist der Block am Schluss kleiner, und das Lernen läuft mit statt zwei Wochen später.
- *Mergen erst nach dem Verstehen:* Freigabe pro PR erst, wenn ich die Verständnisfragen dieses APs beantworten kann, nicht schon dann, wenn die Checks grün sind.
- *Technik:* gestapelte PRs nur mit der Merge-Reihenfolge aus §6 der Übersicht; Handarbeit für mich (Umgebungsdatei, Skripte, Test-Konten) schon im Auftrag einplanen.

## 6 Was sich bewährt hat / was ich anders machen würde

_Wird am Projektende ausformuliert._ Stichworte bisher: erst eigener Entwurf, dann KI; feste Regeln in `CLAUDE.md`; Vorgaben der Übungen vor dem KI-Einsatz prüfen.
