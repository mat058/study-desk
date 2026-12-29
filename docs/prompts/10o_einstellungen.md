# 10o – Einstellungen: Name, Passwort, Konto löschen

**Datum:** 2026-12-29 · **Phase:** Prototype (Erweiterung vor dem Usability-Test) · **Issue:** neu anlegen (`gh issue create`, Milestone wie #14) · **Vorgänger:** 10n (PR #115 muss gemergt sein) · **Entscheid:** D59 · **Mockup:** M16

> Ausnahme von «keine neuen Funktionen» (Entscheid Matteo, 29.12.2026). Danach gilt der Stopp wieder, und die getestete Version (#14) wird eingefroren.

## Ziel
Wer StudyDesk nutzt, kann den eigenen Namen und das Passwort ändern und das Konto samt allen Daten selbst löschen, ohne jemandem schreiben zu müssen.

## Kontext
- `/datenschutz` verspricht heute: «Auf Anfrage werden dein Konto und deine Daten gelöscht.» `scripts/loesche-test-user.js` nimmt aber nur Test-Adressen. Mit dieser Seite braucht es den vorgeschlagenen Schalter `--echt` nicht.
- Mockup `docs/03-decide/mockup-2026-11-29/2026-11-29_m16-einstellungen.png` zeigt die Seite schon. D33: «Einstellungen» kommt in die Sidebar, sobald es eine echte Seite gibt. Das Icon ist in `Icon.svelte` vorhanden.
- Vorhanden und wiederzuverwenden: `pruefePasswort`, `hashePasswort` (`auth.js`), `beendeSession` (`session.js`), `setzeFlash`, Passwortregeln in `pruefeRegistrierung` (`validierung.js`), `loescheKonto` (`scripts/konto-loeschen.js`, #117), `Feld`, `Button`, `Meldung`.

## Vorentscheide
**Umfang aus M16**
- Seite `(app)/einstellungen` mit drei Karten: **Profil** (Name änderbar, E-Mail nur angezeigt), **Passwort ändern**, **Konto löschen**. In der Sidebar unten über dem Namen, wie im Mockup.
- Bewusst weggelassen und in D59 begründet: E-Mail ändern und «Passwort vergessen» (beides braucht einen Mailversand), aktuelles Semester (wird aus dem Datum berechnet), Standardansicht, Widgets, Hinweise, `.ics`-Abo. Keine toten Knöpfe.

**Passwort ändern**
- Felder: aktuelles Passwort, neues Passwort, Wiederholung. Gleiche Regeln wie beim Registrieren, aus **einer** gemeinsamen Funktion, nicht kopiert. Neues Passwort gleich dem alten: Fehler am Feld.
- Falsches aktuelles Passwort: Fehler am Feld, nichts wird geändert. Passwörter nie in `werte` zurückgeben und nie loggen.
- Danach alle **anderen** Sessions dieses Kontos beenden, die aktuelle bleibt. Das steht als Hinweis auf der Seite.
- `autocomplete="current-password"` und `new-password`, damit Passwort-Manager richtig speichern.

**Konto löschen**
- Bestätigung durch Eingabe des aktuellen Passworts in einem normalen Formular. Das ersetzt die Rückfrage und geht ohne JavaScript. Darüber steht klar, was gelöscht wird (Module, Termine, Noten, Anmeldungen) und dass es sich nicht rückgängig machen lässt.
- Gelöscht wird nach **einer** Regel für App und Skript: `loescheKonto` nach `src/lib/server/` verschieben, `scripts/loesche-test-user.js` importiert sie von dort. Datenbankzugriff der App weiterhin nur über `db.js`.
- Die App löscht immer das Konto aus `locals.user.id`. Eine ID oder E-Mail aus dem Formular wird nie verwendet.
- Danach Cookie entfernen, Flash «Dein Konto und deine Daten sind gelöscht.», Weiterleitung auf `/login`.
- Der Monatszähler der Importe bleibt (enthält keine Personendaten).

**Demo-Konto schützen (wichtig)**
- `demo@studydesk.example` wird von den Dozierenden benutzt. Für dieses Konto sind Name ändern, Passwort ändern und Konto löschen **auf dem Server** gesperrt, mit der Meldung «Im Demo-Konto nicht möglich.» Nur ausblenden genügt nicht.
- Die Adresse steht heute nur in `scripts/seed-daten.js`. Eine Quelle für App und Skript daraus machen.

**Datenschutz-Seite**
- Abschnitt «Konto löschen und Fragen» anpassen: selbst löschen unter «Einstellungen», Kontakt bleibt für Fragen und wenn man das Passwort vergessen hat.
- Der alte Cluster in Frankfurt ist noch eine Sicherung mit Konten vom 29.12. Solange er existiert, stimmt «alles gelöscht» für diese Konten nicht ganz. Matteo löscht ihn vor der Abgabe; in D59 und `docs/05-validate/2026-12-29_db-umzug.md` vermerken.

## Auftrag
1. `git fetch`, Branch `feat/einstellungen` von `origin/main` (nach dem Merge von #115). `coaching/` und `Claude outputs/` nicht anfassen.
2. Issue anlegen. Plan im Plan-Modus, auf Freigabe warten.
3. Tests zuerst: Validierung, `db.js` (nur das eigene Konto, andere Sessions, Löschen), Schutz des Demo-Kontos.
4. Umsetzen. Browser prüfen: 390 px und 1440 px, Tastatur, ohne JavaScript.
5. `/security-check` im Plan-Modus (Opus), danach `pr-reviewer`, PR erstellen. Kein Merge ohne «merge #Nr».

## Akzeptanzkriterien
- [ ] Name ändern: Sidebar und «Hallo …» zeigen sofort den neuen Namen
- [ ] Passwort ändern: altes geht nicht mehr, neues geht; ein zweiter Browser ist abgemeldet, der aktuelle nicht
- [ ] Falsches aktuelles Passwort: verständlicher Fehler, nichts geändert
- [ ] Konto löschen: danach keine Daten dieses Kontos mehr in `users`, `modules`, `deadlines`, `importe`, `sessions`; Daten eines zweiten Kontos unverändert
- [ ] Demo-Konto: alle drei Aktionen vom Server abgelehnt, auch bei einem direkt gesendeten Formular
- [ ] Alles geht ohne JavaScript und auf dem Handy (Felder 16 px, Knöpfe 44 px)
- [ ] `/datenschutz` stimmt mit dem Code überein
- [ ] Matteo prüft auf der Preview und mit `scripts/pruefe-db.js`
- [ ] Doku: README 4.1 nach Schema, 3.4 (Sidebar), D59, neue User Stories bei E1, Screenshots, KI-Log, `docs/ki-einsatz.md` §5, Implementierungsplan, `CLAUDE.md` (Status)

## Modell und Werkzeuge
- **Plan, Security-Check und Review:** Opus · **Umsetzung:** Sonnet (D29)

## Ergebnis & eigene Anpassungen
- Issue #118 gab es schon, US-36 bis US-38 ergänzt.
- Zusätzlich nach dem [Security-Check](../extensions/2026-12-29_security-check-10o.md): Passwort-Version, neue Session-ID, zweiter Löschdurchgang.
- `loescheKonto` nimmt jetzt die `_id` statt der E-Mail; die Suche per E-Mail bleibt im Skript.
- Im selben PR: Testunterlagen für den zweiten Usability-Test (#107) und die Quelle des Herbstwald-Fotos (#57).
- Geprüft gegen eine MongoDB im Speicher statt gegen Atlas; die Datei mit den Zugangsdaten wurde nicht angefasst.
