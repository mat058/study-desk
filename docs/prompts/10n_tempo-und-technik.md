# 10n – Tempo und Technik

**Datum:** 2026-12-29 · **Phase:** Prototype (Verbesserungen vor dem Usability-Test) · **Issues:** #78, #110, #95 · **Parallel dazu:** 10m (Hauptordner) · **Entscheid:** D58

> Keine neuen Funktionen. Zuerst die Issues mit `gh issue view 78`, `110`, `95` lesen; widerspricht dieses Rezept einem Issue, im Plan melden.

## Ziel
Seiten laden spürbar schneller (mit Messung vorher und nachher), Noten zählen nie doppelt, der Datenbank-Treiber ist aktuell.

## Kontext
**Tempo (#78, P7 im Kurztest).** Beim Lesen des Codes gefunden, noch nicht gemessen:
- `abgaben/+page.server.js`: `getModules` und `getDeadlines` laufen nacheinander; `noten/+page.server.js` macht es schon mit `Promise.all`
- `session.js` `ladeUser`: bei jeder Anfrage zwei Abfragen nacheinander (Session, dann User)
- `db.js` `verbinden`: zwei `createIndex` nacheinander, bei jedem Kaltstart
- Kein Index auf `userId` bei `modules` und `deadlines`
- Action `status`: mehrere Abfragen nacheinander, danach lädt die Seite neu
- Grösse von `login-hintergrund.jpg`
- Region der Netlify-Funktion gegenüber Atlas: unbekannt, Matteo schaut nach

**Doppelzählung (#110).** Ein nachgetragenes Modul (`nurNote`) und später dasselbe als normales Modul zählen beide. `istNameFrei` (`noten.js`) prüft nur beim Nachtragen. `module/neu` und `module/[id]/bearbeiten` prüfen nicht, weil `getModules` Nachträge ausblendet.

**Treiber (#95).** `mongodb` in `package.json`.

## Vorentscheide
- **Reihenfolge:** 1. messen (vorher) → 2. #78 → 3. messen (nachher) → 4. #110 → 5. #95. Je ein eigener Commit.
- **Messen:** gleiche Seiten vorher und nachher (Dashboard, Termine, Modul, Statuswechsel), je 10 Aufrufe, Median, Kaltstart getrennt. Anzahl der Datenbank-Aufrufe pro Seite dazu. Lokale Werte und Werte auf Netlify nie mischen. Werte auf Netlify liest Matteo in den DevTools ab: dafür eine kurze Klickanleitung schreiben.
- **Verbessern:** nur, was die Messung bestätigt. Unabhängige Abfragen parallel, fehlende Indizes. Kein Cache für persönliche Daten, `cache-control: no-store` bleibt. Die Prüfung der Session bleibt bei jeder Anfrage.
- **#110:** Beim Anlegen und Bearbeiten eines normalen Moduls gegen die Nachträge prüfen (gleicher Name, gleiches Semester). Treffer → Fehler am Feld «Name» mit Hinweis, den Nachtrag zuerst unter «Noten» zu löschen. Nie still löschen. Zwei normale Module mit gleichem Namen bleiben erlaubt.
- **#95:** gezielt aktualisieren. **Nie `npm audit fix --force` (D6).** Danach führt Matteo `node --env-file=.env scripts/pruefe-db.js` selbst aus.

## Auftrag
1. `git fetch`, neuer Branch `feat/tempo-technik` von `origin/main`.
2. Plan im Plan-Modus, auf Freigabe warten. Tests zuerst für #110.
3. Dev-Server auf `http://127.0.0.1:5174` statt `localhost`, sonst teilt er sich das Login-Cookie mit der anderen Session.
4. `pr-reviewer`; bei Änderungen an `session.js` zusätzlich `/security-check`. PR erstellen. Kein Merge ohne «merge #Nr».

**Abgrenzung zu 10m (läuft parallel):** keine `.svelte`-Dateien, kein `app.css`, kein `src/lib/abgaben.js`. In `abgaben/+page.server.js` nur die Datenbank-Aufrufe ändern. Gemeinsame Doku (README, `CLAUDE.md`, `decisions.md`, `ai-log.md`, `ki-einsatz.md`) erst nach dem Merge von 10m nachführen, vorher `origin/main` holen.

## Akzeptanzkriterien
- [ ] Messwerte vorher und nachher als Tabelle in `docs/05-validate/`, mit Umgebung und Anzahl Aufrufe
- [ ] Gleiche Daten auf allen Seiten wie vorher, alle Tests grün
- [ ] Fremde Daten bleiben unsichtbar (US-03), auch nach Änderungen an den Abfragen
- [ ] Nachgetragenes Modul lässt sich nicht nochmals normal anlegen, auch nicht über Bearbeiten (Name oder Semester ändern)
- [ ] `pruefe-db.js` von Matteo ohne Fehler
- [ ] README 3.5 (Bezug P7), README-Hinweis zu #110 entfernt, D58, Doku wie üblich

## Modell und Werkzeuge
- **Plan und Review:** Opus · **Umsetzung:** Sonnet

## Ergebnis & eigene Anpassungen
- Ursache lag vor allem in der Entfernung: Die Datenbank ist von Frankfurt nach N. Virginia umgezogen (Entscheid Matteo, D58).
- `session.js` bleibt unverändert. Lokale Nachher-Werte entfallen (nach dem Umzug nicht vergleichbar).
- Zusätzlich #117 (Kontolöschung entfernt auch Module und Termine), nur für Test-Adressen. Echte Konten: 10o «Einstellungen», Löschen in der App.
