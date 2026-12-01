# Review `pr-reviewer` – AP 7 (01.12.2026)

- **Was:** Originalbericht des Subagents `pr-reviewer` (`.claude/agents/pr-reviewer.md`, Modell Opus), im autonomen Lauf (D38) von Claude Code (Opus 5.5) auf dem Branch `feat/dashboard` gestartet (Diff gegen `feat/abgaben`). Nachweis für Kapitel 4.2.2.
- **Ergebnis:** «Erst nachbessern» (ein Logikfehler, Bericht ablegen).
- **Umgang mit den Befunden:** `docs/prompts/07_dashboard.md` (Ergebnis & eigene Anpassungen), `docs/decisions.md` D40, Commit «fix: Review-Befunde AP 7» und die Doku-Commits danach.
- Text unverändert aus der Rückmeldung des Subagents übernommen (nur die Einrückung der Rückmeldung entfernt; absolute Pfade des Entwicklungsrechners in der Dateiliste am Ende durch Repo-relative ersetzt, Repo ist öffentlich).

---

## Review AP 7 Dashboard (feat/dashboard gegen feat/abgaben)

Ich habe geprüft und nichts geändert. Ausgeführt: `npm run lint` lief sauber, `npm test` ergab 215 von 215 grün, `npm run build` ging durch. `svelte-check` meldet 399 Fehler, alle zu `$types`/impliziten `any`, und das schon vor AP 7. Das gehört zu #49 und betrifft diesen Branch nicht. `.env` habe ich nicht gelesen.

### 1. Urteil
**Erst nachbessern.** Es geht um einen kleinen Logikfehler und den Review-Bericht, der noch abgelegt werden muss. Sonst ist der Stand sauber und gut testbar.

### 2. Muss behoben werden
1. **Eine Abgabe, die heute fällig war, steht als «heute» da, nur in Rot.** Die Stellen sind `src/lib/dashboard.js:62` (`relativerTag` rechnet nur in Kalendertagen), `src/routes/(app)/+page.server.js:41` und `:50` sowie `src/routes/(app)/+page.svelte:81`. Ich habe es mit `node` nachgestellt: Frist heute 08:00, jetzt 14:00 Zürich. Ergebnis: `deadlineZustand` = `ueberfaellig`, `relativerTag` = `heute`.
   - Folge: In «Nächste 5 Abgaben» zeigt nur die rote Farbe, dass die Abgabe überfällig ist. Das verletzt «Status nicht nur über Farbe».
   - Die Überfällig-Karte zeigt dann «MA · Übung 4 heute». Laut Rezept soll dort «seit n Tagen» stehen.
   - Vorschlag: für den Zustand `ueberfaellig` bei 0 Tagen den Text «heute überfällig» verwenden, entweder in `relativerTag` mit dem Zustand als Parameter oder in `+page.server.js`. Dazu einen Test mit `zeit: '08:00'` am selben Tag.
2. **Ein Akzeptanzkriterium ist noch offen** (`docs/prompts/07_dashboard.md:48`). Dieser Bericht muss als Original nach `docs/extensions/`. Danach Zeile 48 abhaken, Plan §7 und ai-log ergänzen («PR folgt» → PR-Nummer). Der PR braucht `closes #16, #26, #32`.

### 3. Sollte verbessert werden
- **Überschriften-Ebenen:** `ModulKarte.svelte:26` nutzt `<h2>`, die Karten stehen auf dem Dashboard aber unter der `<h2>Module</h2>` (`+page.svelte:97/104`). Für Screenreader ist die Gliederung damit flach. Besser ein Prop `ebene` oder ein fester Wert `h3` (auf `/module` passt `h2`).
- **Schwer zu erklären für Matteo:** `dashboard.js:77` `const z = (ergebnis[abgabe.moduleId] ??= {...})`. Das ist eine Zuweisung als Ausdruck plus `??=`, so etwas gibt es in Java und Python nicht. Einfacher wäre: `if (!ergebnis[id]) { ergebnis[id] = { offen: 0, ... }; } const z = ergebnis[id];`. Am besten auch `z` in `zaehler` umbenennen.
- **Schwelle doppelt:** `+page.svelte:44` schreibt «(≥ 3)» fest hinein, obwohl es `BELASTUNG_HOCH` gibt (`dashboard.js:49`). Den Text aus dem Server mitgeben oder die Konstante importieren.
- **Kopplung in ModulKarte:** `ModulKarte.svelte:13` setzt als Standardwert `zeile = modulZeile(undefined)`. Die Komponente importiert dafür die Dashboard-Logik. Einfacher: `zeile` immer mitgeben (beide Aufrufer tun das schon) oder ein einfaches Objekt `{ text: 'noch keine Abgaben', art: 'leer', anteil: 0 }` als Standardwert.
- **CSS doppelt:** `.nur-screenreader` steht jetzt zum dritten Mal im Code (`+page.svelte:268`, `AbgabenTabelle.svelte:210`, `ModulFormular.svelte:187`). Gehört einmal in `src/app.css`. Gleiches Muster bei `.button` (6 Kopien) und `.balken` (KpiKarte/ModulKarte); dafür als Issue erfassen, nicht in diesem PR.
- **Testlücken in `dashboard.test.js`:** Es fehlen «überfällig am selben Tag» (siehe Muss 1), eine Woche in der Sommerzeit (UTC+2) und eine Prüfung, dass `naechsteAbgaben` die Eingabe nicht verändert.
- **Akzeptanzkriterium «375 px: Liste als Karten»:** Umgesetzt sind Zeilen, bei denen der Typ ausgeblendet wird (`+page.svelte`, Media-Query am Ende). Gut lesbar (Screenshot «handy»), aber keine Karten. Entweder das Kriterium umformulieren oder die Abweichung im Rezept vermerken. Der Typ fehlt auf dem Handy ganz, auch das kurz dokumentieren.

**Kann:**
- `dashboard.js:110` nutzt `formatiereDatumKurz(...).slice(0, 6)`. Eine eigene kleine Funktion `formatiereTagMonat` wäre klarer.
- Hat jemand nur Module in einem anderen Semester (z. B. FS27), zeigt das Dashboard «+ Modul hinzufügen» und «Fortschritt 0 / 0» ohne Hinweis. Ein Satz wie «Keine Module im HS26 – alle Module ansehen» würde helfen.
- «1 / 6» liest ein Screenreader als «1 Schrägstrich 6». «1 von 6» wäre besser.

### 4. Akzeptanzkriterien

| Kriterium | Status | Beleg |
|---|---|---|
| Kennzahlen stimmen, Warnung ab 3, Notenschnitt «–» | erfüllt, mit einer Ausnahme | `kennzahlen` mit Tests; Screenshot «gefuellt» (1 / 4 mit Warnung / 1/6) stimmt mit den Testdaten überein. Nicht erfüllt beim Grenzfall «heute überfällig» (Muss 1) |
| Nächste 5 nur offen/in Arbeit, nach Datum, relativer Tag, überfällige rot | teilweise | `naechsteAbgaben` getestet (Sortierung nach Datum und Zeit). Bei «heute überfällig» zeigt nur die Farbe den Zustand |
| Module des aktuellen Semesters mit Zählern, gleiche Logik auf `/module` | erfüllt | `+page.server.js` filtert nach `semester`, `module/+page.server.js:10`, Tests `abgabenProModul`/`modulZeile`, Screenshot Modulliste |
| Leer-Zustand M19 nach Registrieren, verschwindet bei Daten | erfüllt | `istLeer` = keine Module und keine Abgaben; gestrichelte Karte nur ohne Module im Semester; Screenshot «leer» |
| Datumzeile Zürcher Zeit, deutsch; keine toten Links | erfüllt | `formatiereTagLang` mit Test 23:30 UTC. Alle Ziele vorhanden: `/module/neu`, `/abgaben/neu` (mit Hinweis ohne Module), `/abgaben`, `/abgaben/[id]`, `/module/[id]`. Kein «Widgets anpassen» (D40) |
| 375 px: Kennzahlen 2×2, Liste als Karten | teilweise | 2×2 erfüllt (Screenshot «handy»). Liste als Zeilen statt Karten |
| Tests grün, Prettier, pr-reviewer, Bericht in `docs/extensions/` | teilweise | 215 Tests grün, Prettier sauber. Bericht noch nicht abgelegt |
| Screenshots (4 Stück) | erfüllt | `docs/04-prototype/screenshots/2026-12-01_ap7_*`, in `SCREENSHOTS.md` und README eingetragen |
| Doku (README 3.4.1/3.4.2, D40, KI-Log, Plan §7, Mockup-Review, CLAUDE.md) | erfüllt | alles im Diff vorhanden; README 3.4.2 beantwortet beide Verständnisfragen. PR mit `closes` steht noch aus |
| Matteo kann erklären | nicht prüfbar | Fragen unten |

**Struktur, Sicherheit und Daten pro User:** keine Befunde.
- DB-Zugriff läuft nur über `db.getModules` und `db.getDeadlines` mit `locals.user.id`.
- Keine `userId` geht an den Browser: `bereiteZeileAuf` gibt nur ausgewählte Felder zurück, die Module werden einzeln zerlegt, die Kennzahlen sind nur Zahlen und Text.
- Runes und `#lib`-Imports sind korrekt. Nutzertext wird von Svelte escaped.
- Diese Seite hat keine Form Actions, darum gibt es nichts zu Validierung oder Formular-Feedback zu prüfen.

### 5. Drei Fragen an Matteo
1. `wochenbereich` (`src/lib/dashboard.js`, Anfang) holt erst `heuteZuerich(jetzt)` und bestimmt dann den Wochentag mit `Date.UTC(...).getUTCDay()`. Warum nicht einfach `new Date().getDay()`? Was zeigt «Diese Woche» auf Netlify am Sonntag um 23:30 Zürcher Zeit, wenn man es falsch macht?
2. In `src/routes/(app)/+page.server.js` bekommt `kennzahlen` zwei Listen: `abgaben` und `semesterAbgaben`. Welche Kennzahl rechnet mit welcher Liste und warum? Warum zählt eine überfällige Abgabe nicht auch bei «Diese Woche» (D40)?
3. Wie stellst du sicher, dass die `userId` nicht im Browser landet? Zeig die zwei Stellen dafür (`bereiteZeileAuf` in `src/lib/abgaben.js` und das `map` über `semesterModule`). Was würde passieren, wenn du `module: semesterModule` direkt zurückgibst?

Relevante Dateien:
- src/lib/dashboard.js
- src/lib/dashboard.test.js
- src/routes/(app)/+page.server.js
- src/routes/(app)/+page.svelte
- src/lib/components/ModulKarte.svelte
- src/lib/components/KpiKarte.svelte
- docs/prompts/07_dashboard.md
