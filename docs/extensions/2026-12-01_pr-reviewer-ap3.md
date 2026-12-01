# Review `pr-reviewer` – AP 3, zweiter Lauf (01.12.2026)

- **Was:** Originalbericht des Subagents `pr-reviewer` (`.claude/agents/pr-reviewer.md`, Modell Opus), von Matteo in Claude Code auf dem Branch `feat/login` (PR #56) gestartet – nach den Korrekturen vom 29.11. und mit den noch nicht committeten Doku-Änderungen vom 01.12. Nachweis für Kapitel 4.2.2.
- **Erster Lauf (29.11.):** Ergebnis «bereit nach Klärung», dokumentiert in `docs/prompts/03_login.md`.
- **Umgang mit den Befunden:** `docs/prompts/03_login.md` (Ergebnis & eigene Anpassungen), `docs/decisions.md` D35, Commits vom 01.12.
- Text unverändert aus dem Terminal kopiert (Markdown-Formatierung ging beim Kopieren verloren).

---

Review AP 3 «Registrieren, Anmelden, Abmelden» (feat/login, PR #56)

Geprüft: git diff main...feat/login (45 Dateien), die nicht committeten Änderungen, alle 5 neuen Screenshots (angeschaut) und die Mockups M01/M02.

npm run lint (nur Prettier): grün
npm test: 133 von 133 grün
npm run build (adapter-netlify): grün
Den Login im Browser habe ich nicht selbst durchgespielt. Dafür hätte ich die DB über .env gebraucht.
1. Urteil

Erst nachbessern. Am Code gibt es nichts Blockierendes. Was fehlt, ist Doku und Nachweis.

Die früheren Befunde sind tatsächlich umgesetzt:

scrypt N = 2^17 mit Parametern im Hash: src/lib/server/auth.js:16-18, :41-43
Grenzen beim Lesen des Hashes: auth.js:22-25, :50-66
Attrappen-Hash mit Test: auth.js:72-78, auth.test.js:80-93
Security-Header: src/hooks.server.js:38-42
Tests für session.js: session.test.js, 12 Fälle
.gitignore ohne !.env.test; es ist keine Env-Datei mit Secrets getrackt
2. Muss behoben werden
Dashboard-Screenshot zeigt nicht, was er belegen soll. docs/04-prototype/screenshots/2026-12-01_ap3_dashboard-hallo.png (1920×866) ist unten abgeschnitten. Name, Initialen und «Abmelden» unten in der Sidebar fehlen. Der Alt-Text in README.md (neue Zeile ca. 163: «Name und «Abmelden» unten in der Sidebar») und docs/SCREENSHOTS.md:26 behaupten das aber. Neu aufnehmen mit der ganzen Fensterhöhe, wie 2026-11-29_ap2_sidebar-dashboard.png. Gleiches Problem bei 2026-12-01_ap3_404-mit-sidebar.png (853 px hoch, ohne User-Block); das ist weniger kritisch.
Herbstwald-Foto: Lizenz offen, der Entscheid ist nicht nachgeführt.
docs/sources.md:11 nennt das Foto jetzt «Platzhalter, wird vor der Abgabe ersetzt».
Dazu gibt es kein Issue (gh issue list --search Foto findet nichts) und keinen Eintrag in docs/decisions.md.
CLAUDE.md:66 und docs/prompts/03_login.md:55 verlangen weiterhin «Quelle/Lizenz vor dem Merge».
Der Merge bringt das Foto in den öffentlichen Production-Deploy, und Urheberrecht ist eine Bestehensvoraussetzung.
Vorschlag: Entweder vor dem Merge ersetzen oder vorläufig nur die grüne Ersatzfarbe zeigen. (auth)/+layout.svelte:22 hat sie schon als Fallback. Oder Issue plus D-Eintrag anlegen und CLAUDE.md und Rezept angleichen.
Doku-Änderungen sind nicht im PR. README.md, docs/SCREENSHOTS.md, docs/sources.md und die 5 Screenshots sind noch nicht committet, PR #56 enthält sie also nicht.
3. Sollte verbessert werden
src/lib/server/auth.js:80: Der Kommentar sagt «Format siehe alsText». Die Funktion heisst hashAlsText. alsText gibt es in db.js mit anderer Bedeutung, das verwirrt.
src/routes/(auth)/login/+page.server.js:22: user?.passwordHash ?? ATTRAPPEN_HASH ist für Matteo schwer zu erklären. Einfacher wäre const gespeicherterHash = user ? user.passwordHash : ATTRAPPEN_HASH;.
src/routes/+error.svelte:2-3: Der Kommentar ist ungenau. Wegen (app)/[...rest] passt jetzt jede Adresse zu einer Route. Die äussere Fehlerseite greift also nur noch bei Fehlern in (auth) oder im Root-Layout. Nebenwirkung: Wer nicht angemeldet ist und z. B. /robots.txt aufruft, bekommt 303 auf /login statt 404. Das ist harmlos, gehört aber in den Kommentar.
src/lib/validierung.js:177: pruefeLogin hat für die E-Mail keine Obergrenze. pruefeRegistrierung prüft dagegen 254 Zeichen (:145). Einheitlich machen.
Doppeltes Issue: #51 und #55 sind beide «Rate-Limit Login». D34 und das Rezept verweisen auf #55, also #51 als Duplikat schliessen.
docs/prompts/03_login.md:42: Die AK-Checkbox «Screenshots» ist nicht abgehakt. :55 («Offen vor dem Merge») ist veraltet.
README.md:147: «weitere Screens folgen mit AP 3–7» heisst jetzt «AP 4–7».
docs/ai-log.md: Für die Arbeit vom 01.12. (Screenshots, Entscheid «Foto als Platzhalter») fehlt ein Eintrag, falls sie mit KI gemacht wurde.
docs/SCREENSHOTS.md:35: Der Originalbericht pr-reviewer AP 3 (docs/extensions/2026-12-01_pr-reviewer-ap3.md) fehlt noch. Er ist der Nachweis für 4.2.2.
2026-12-01_ap3_registrieren-fehler.jpg zeigt «Matteo Rotzer / matteo.rotzer@test.com». Die Konvention in SCREENSHOTS.md:7 sagt «keine echten Personendaten». Besser «Max Muster / max@example.com».
Bedienbarkeit (optional): Nach einem Fehler steht der Fokus wieder oben auf der Seite. Wer mit der Tastatur arbeitet, muss das fehlerhafte Feld selbst suchen. Labels, aria-describedby, aria-invalid und role="alert" sind gut gelöst (Feld.svelte:22-35, Meldung.svelte:9).
Vor dem Merge: Test-User ap3-test/ap3-test2 in Atlas löschen (ist bekannt).

Struktur ist in Ordnung:

DB-Zugriff nur in db.js. getUserById und die Session-Funktionen ohne userId sind als Ausnahme begründet (db.js:137-139).
Laden in load, Schreiben über Form Actions bzw. POST /abmelden.
Imports über #lib, Runes, deutsche Kommentare, keine Secrets im Diff.
Das Mockup ist bis auf die begründeten Auslassungen («Passwort vergessen?», grüne Meldung erst mit AP 4) getroffen.
4. Akzeptanzkriterien
AK	Status	Beleg
US-01: E-Mail gültig und neu, Passwort ≥ 8, sonst konkrete Meldung	erfüllt	validierung.js:143-161, registrieren/+page.server.js:18-23, Unique-Index db.js:44, Screenshot registrieren-fehler
US-01: Passwort nur gehasht	erfüllt	auth.js:83-87, registrieren/+page.server.js:16-17, Test «speichert nie das Klartext-Passwort»
US-01: Danach angemeldet, auf dem Dashboard	erfüllt (Code), Nachweis unvollständig	registrieren/+page.server.js:27-28; Screenshot abgeschnitten (Muss 1)
US-02: Falscher Login gibt eine einheitliche Meldung	erfüllt	login/+page.server.js:9,21-25, Screenshot login-fehler
US-02: Angemeldet nach Neuladen	erfüllt laut Code, im Browser nicht selbst geprüft	session.js:32-44,57-79, hooks.server.js:16
US-02: Nach Abmelden keine geschützte Seite	erfüllt laut Code	abmelden/+server.js, hooks.server.js:18-24 (inkl. no-store gegen die Zurück-Taste), session.test.js «löscht Session und Cookie»
US-03: Jeder Datensatz gehört einem User	erfüllt	db.js:96-100 (pruefeUserId), alle Abfragen mit userId
US-03: Fremde URL ergibt 404	im Browser nicht prüfbar (erst AP 5/6)	db.test.js (null bei fremder ID), (app)/+error.svelte bereit
Cookie httpOnly/secure/lax/path, 30 Tage bzw. Session-Cookie, expiresAt selbst geprüft	erfüllt	session.js:25-44,67, session.test.js:62-84,120
/security-check ohne 🔴, Screenshot	erfüllt	docs/extensions/2026-11-29_security-check.png, Befunde im Code nachgeprüft
Screenshots Login, Fehlermeldung, Registrieren	teilweise	vorhanden, aber nicht committet; Dashboard und 404 abgeschnitten; Checkbox im Rezept offen
Matteo kann den Ablauf erklären	nicht prüfbar	Fragen unten
Leer-Zustand M19 (#16)	teilweise, bewusst AP 7	(app)/+page.svelte:16-17

Doku-Stand:

Erledigt: README 3.4.1/3.4.2, D34, ki-einsatz.md §5, ai-log.md (29.11.), Plan §7.
Offen: siehe Muss 2–3 und die Punkte unter «Sollte».
5. Drei Fragen an Matteo
Was passiert der Reihe nach vom Klick auf «Anmelden» bis «Hallo Matteo»? Welche Dateien laufen in welcher Reihenfolge, was steht danach im Cookie, und was steht in der Collection sessions?
Warum ruft starteSession als Erstes beendeSession auf (session.js:34)? Welcher Angriff wäre ohne eine neue Session-ID bei jedem Login möglich?
Was passiert mit bestehenden Konten, wenn du morgen SCRYPT_LOG_N in auth.js:16 auf 18 erhöhst? Und wer sorgt dafür, dass eine Sitzung ohne «Angemeldet bleiben» nach einem Tag endet, obwohl der Browser das Cookie vielleicht noch hat?
