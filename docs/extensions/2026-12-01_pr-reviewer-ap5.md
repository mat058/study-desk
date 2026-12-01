# Review `pr-reviewer` – AP 5 (01.12.2026)

- **Was:** Originalbericht des Subagents `pr-reviewer` (`.claude/agents/pr-reviewer.md`, Modell Opus), von Claude Code (Sonnet 5.5) nach der Umsetzung auf dem Branch `feat/module` gestartet. Nachweis für Kapitel 4.2.2.
- **Erster und einziger Lauf:** Ergebnis «Bereit für den PR» nach zwei kleinen Muss-Punkten (Bericht ablegen, fremde ID im Browser belegen).
- **Umgang mit den Befunden:** `docs/prompts/05_module.md` (Ergebnis & eigene Anpassungen), `docs/decisions.md` D37 (bekannte Grenzen), `docs/ai-log.md` und `docs/ki-einsatz.md`; Commit `bafd69e` und die Doku-Commits danach.
- Text unverändert aus der Rückmeldung des Subagents übernommen (nur die Einrückung der Rückmeldung entfernt; absolute Pfade des Entwicklungsrechners in der Dateiliste am Ende durch Repo-relative ersetzt, Repo ist öffentlich).

---

## Review AP 5 Module + Seed (Branch `feat/module` gegen `main`)

Ausgeführt: `npm run lint` (Prettier sauber), `npm test` (10 Dateien, 169 Tests grün), `npm run build` (ok), `node --check` für `scripts/seed.js`, `pruefe-db.js` und `hilfen.js` (ok). `svelte-check` meldet 305 Fehler, alle vom Typ «`./$types.js` fehlt / implizit any». Den gleichen Fehler gibt es in den alten Dateien (auth, abmelden), er gehört also zu Issue #49 und nicht zu AP 5. Es gibt 0 Svelte-Warnungen, also auch keine a11y-Warnungen. `.env` habe ich nicht gelesen. `seed.js` und `pruefe-db.js` habe ich nicht gegen Atlas laufen lassen, das war ohne `.env` nicht möglich.

### 1. Urteil
**Bereit für den PR**, nachdem die beiden kleinen Muss-Punkte erledigt sind (nur Doku bzw. Nachweis). Bei der Sicherheit habe ich keine Lücke gefunden.

### 2. Muss behoben werden
1. **Originalbericht des `pr-reviewer` fehlt.** Laut Rezept (`docs/prompts/05_module.md`, «Nach der Umsetzung» 1) gehört er nach `docs/extensions/2026-12-01_pr-reviewer-ap5.md`, so wie bei AP 3 und AP 4. Auch `docs/ai-log.md` (neue Zeile) und `docs/ki-einsatz.md` §5 schreiben noch «Lauf folgt». Beides nach diesem Review nachführen.
2. **Screenshot-Name und AK-Checkboxen passen nicht zum Rezept.** Das AK verlangt `modul-404-fremde-id`, abgelegt ist `2026-12-01_ap5_modul-404.jpg`, und laut Rezept («Ergebnis») ist nur eine gelöschte oder ungültige ID geprüft, keine fremde. Die Checkboxen in `docs/prompts/05_module.md` (Abschnitt Akzeptanzkriterien) sind alle noch `[ ]`. Ich schlage vor, den Fall mit zwei Konten kurz im Browser nachzuholen (Modul-URL von Konto A in Konto B öffnen) und den Screenshot umzubenennen oder zu ergänzen. Sonst ist «US-03 jetzt im Browser belegt» in README 3.4.1 zu stark formuliert.

### 3. Sollte verbessert werden
- **Funktioniert nur, weil `redirect()` eine Exception wirft:** `src/routes/(app)/module/[id]/bearbeiten/+page.server.js:41, 56, 65, 68`. `if (!modul) nichtGefunden(cookies);` läuft ohne `return` weiter, danach wird `modul.kuerzel` benutzt. Korrekt ist das nur, weil `redirect` intern wirft. Für jemanden mit Java/Python-Hintergrund ist das schwer zu sehen. Einfacher: `return nichtGefunden(cookies);` schreiben oder bei `nichtGefunden` (Z. 18–21) kommentieren: «redirect wirft, danach läuft nichts mehr».
- **Auto-Submit beim Semester-Filter:** `src/routes/(app)/module/+page.svelte:36`. `onchange → requestSubmit()` lädt die Seite in manchen Browsern schon bei jedem Pfeiltasten-Schritt neu (Firefox/Windows, geschlossenes Select), dabei geht der Fokus verloren (WCAG 3.2.2). Zwei Möglichkeiten: den Button «Anzeigen» (Z. 43) immer zeigen statt nur in `<noscript>`, oder die Grenze in D37 dokumentieren.
- **Farbfehler hängt nicht am Feld:** `src/lib/components/ModulFormular.svelte:80–98`. `fehler.farbe` ist weder über `aria-describedby` mit dem `<fieldset>` verbunden, noch haben die Radios `aria-invalid`. Das passiert praktisch nur bei manipulierten Formularen, ist aber anders als bei `Feld`/`AuswahlFeld`.
- **Kein Fokus und keine Zusammenfassung nach Serverfehlern:** gilt für `neu` und `bearbeiten`. Nach `fail(400)` startet der Fokus oben auf der Seite, und ein Screenreader-Nutzer erfährt nicht, dass es Fehler gibt. Einfach: ein `Meldung`-Kasten «Bitte die markierten Felder prüfen» über dem Formular.
- **Kürzel wird nicht vereinheitlicht:** `src/lib/validierung.js:50`. Ein klein geschriebenes «pt» wird so gespeichert und erscheint auch so in Karte, Toast und Fehlertext. Der Screenshot `modul-neu-doppeltes-kuerzel` zeigt «Kürzel pt existiert …», das Mockup M09 dagegen «PT». Vorschlag: `.toUpperCase()` wie beim Semester, mit Test.
- **Semester-Grenze nur im Browser:** Der Server nimmt jedes `HS|FS\d\d` an, z. B. FS99, obwohl die Auswahl nur 4–5 Werte anbietet (`neu/+page.server.js:22`). Das ist kein Sicherheitsproblem, aber das AK «Semester (HS26/FS27)» wird so nur im Browser durchgesetzt. Optional prüfen, ob `werte.semester` in `semesterOptionen(...)` liegt.

### Kann (Kleinigkeiten)
- Kommentar am falschen Ort: `src/routes/(app)/module/[id]/+page.svelte:5`. «Die Farbe kommt aus der Datenbank …» steht über `unterzeile` statt über `farbe` (Z. 13).
- Doppelte Logik: Die Hex-Prüfung mit Ersatzfarbe steht in `ModulKarte.svelte:17` und `[id]/+page.svelte:13`. Besser als `sichereFarbe()` in `src/lib/module.js` mit Test. Die Styles `.karte` und `.button` sind ebenfalls dreifach kopiert (`neu`, `bearbeiten`, Übersicht, Space).
- Nach dem Löschen geht es zurück auf `/module` statt `/module?semester=<Semester des Moduls>` (`bearbeiten/+page.server.js:71`). Das verhält sich anders als nach dem Speichern.
- Der Text der Rückfrage steht auf der Bearbeiten-Seite zweimal (Abschnitt und Dialog, `bearbeiten/+page.svelte:32` und `:36`). Das ist gewollt, für die Bildschirmlesung aber redundant.

### Sicherheit (geprüft, in Ordnung)
- **userId kommt immer aus `locals`:** Alle Aufrufe nutzen `locals.user.id` (Form `{ id, … }` aus `session.js:78`). `getModule`, `updateModule`, `deleteModule` und `countDeadlinesOfModule` filtern in `db.js` nach `userId`. Ungültige IDs ergeben `null`, daraus wird ein 404 oder ein roter Toast.
- **Keine userId im Browser:** Alle `load` geben nur eine Whitelist der Felder zurück (`module/+page.server.js:16`, `[id]/+page.server.js:15`, `bearbeiten/+page.server.js:28`).
- **`?semester=`:** wird nur über `waehleSemester` übernommen, also nur «alle» oder ein vorhandenes Semester.
- **Redirects:** Die Ziele sind feste Pfade plus ein Semester, das per Regex geprüft ist. Es gibt keinen Open Redirect.
- **XSS:** Svelte escaped alle Texte. Die Farbe ist in `pruefeModul` auf `MODUL_FARBEN` beschränkt und beim Rendern noch einmal per Hex-Regex geprüft. Das Kürzel im Flash ist maximal 10 Zeichen lang, der Flash-Text maximal 200.
- **CSRF:** Die SvelteKit-Origin-Prüfung ist aktiv (kein `csrf` in `vite.config.js` abgeschaltet). Das Flash-Cookie ist `httpOnly`, `sameSite=lax`, `secure`.
- **Formular-Felder:** `nurErlaubte` verhindert, dass ein Formular `userId` oder `archived` überschreibt.
- **Skripte:** `seed.js` arbeitet nur mit `user._id` aus `getUserByEmail(email)`. `--reset` löscht über `db.deleteModule(user._id, …)`, also nur das angegebene Konto. Fehlertexte laufen durch `ohneGeheimnisse`. Ausgegeben werden nur `DB_NAME` und die E-Mail, nie `DB_URI`. Der Refactor von `pruefe-db.js` übernimmt Hook und `ohneGeheimnisse` unverändert aus `hilfen.js`.
- **Race beim Kürzel:** Zwei gleichzeitige Absendungen könnten dasselbe Kürzel anlegen. Das ist in D37 und README als Grenze dokumentiert, für einen Prototyp in Ordnung.

### 4. Akzeptanzkriterien

| AK | Status | Beleg |
|---|---|---|
| Pflichtfelder, ECTS 1–30, Fehler am Feld, Werte bleiben, Kürzel pro Semester eindeutig | erfüllt (Kürzel-Gross/klein siehe Sollte) | `validierung.js:46–81`, `module.js:30` `istKuerzelFrei` mit Tests, `neu/+page.server.js:22–33`, `fail(400,{fehler,werte})`; Screenshots `modul-neu-fehler`, `-doppeltes-kuerzel` |
| Neues Modul sofort sichtbar, Kopfzeile, Filter ohne JS | erfüllt | Redirect `?semester=` (`neu/+page.server.js:41`), `modulStatistik`, GET-Formular mit `<noscript>`-Button |
| Farbe (7 aus `MODUL_FARBEN`) auf Karte und im Space | erfüllt | `ModulKarte.svelte` Balken links, `[id]/+page.svelte` `border-left` |
| Bearbeiten vorausgefüllt inkl. Farbe; Löschen nur nach Rückfrage mit Anzahl; Abgaben mitgelöscht | erfüllt | `bearbeiten/+page.svelte:20`, `countDeadlinesOfModule`, `Rueckfrage.svelte` (`<dialog>`, Escape und Fokus-Falle vom Browser), `db.deleteModule` |
| Erfolgs-Toast und roter Toast «Modul nicht mehr vorhanden» | erfüllt | `bearbeiten/+page.server.js:18–21`; Screenshot `toast-fehler` |
| Fremde oder ungültige ID → 404 mit Sidebar | teilweise | Code korrekt (`[id]/+page.server.js:13`), im Browser aber nur gelöschte/ungültige ID belegt, keine fremde (Muss 2) |
| Leer-Zustand; 375 px einspaltig | erfüllt | `LeerZustand.svelte`, Raster `auto-fill minmax(260px)`; Screenshots `module-leer`, `module-handy` |
| `seed.js`: fünf Module, zweimal ohne Duplikate, `--reset` nur eigener User | erfüllt im Code, Lauf nicht prüfbar (ohne `.env`) | `seed.js:201–214`; laut Rezept von Matteo zweimal ausgeführt |
| Tests grün, Prettier sauber, `pr-reviewer` ohne Muss | erfüllt / offen | 169 Tests grün, Prettier ok; Reviewbericht noch nicht abgelegt (Muss 1) |
| Screenshots `2026-12-0X_ap5_*` | weitgehend | Alle vorhanden, nur `modul-404-fremde-id` heisst anders |
| Doku: README 3.4.1/3.4.2, D37, KI-Log, Plan §4/§7, CLAUDE.md, Mockup-Review M07/M09 | erfüllt | Alles im Diff vorhanden; der Eintrag zum Review fehlt noch (Muss 1) |
| Matteo kann den Weg eines Absendens erklären | nicht prüfbar | README 3.4.2 «Ablauf eines Absendens» ist vorhanden |

### 5. Drei Fragen an Matteo
1. In `bearbeiten/+page.server.js` steht in Z. 56 `if (!modul) nichtGefunden(cookies);` ohne `return`, und in Z. 58 wird trotzdem `modul.kuerzel` benutzt. Warum stürzt das nie mit «modul is null» ab, und was würde passieren, wenn `redirect()` einfach einen Wert zurückgäbe statt zu werfen?
2. Das Formular hat `novalidate` und `required`. Was genau verhindert, dass jemand per `curl` ein Modul mit `ects=999` oder `farbe=red;background:url(...)` anlegt? Nenne die zwei Stellen im Code, die das abfangen.
3. Ein Angreifer ist eingeloggt und schickt ein POST an `/module/<ID eines fremden Moduls>/bearbeiten?/loeschen`. Gehe den Weg durch `loeschen` und `db.deleteModule` durch: An welcher Zeile scheitert er, und was sieht er danach im Browser?

Relevante Dateien:
- src/routes/(app)/module/[id]/bearbeiten/+page.server.js
- src/routes/(app)/module/+page.svelte
- src/lib/components/ModulFormular.svelte
- src/routes/(app)/module/[id]/+page.svelte
- src/lib/validierung.js
- docs/prompts/05_module.md
