# PR-Review 10e – Prüfung: Uhrzeit nicht mit 23:59 vorbelegen (#81)

**Datum:** 2026-12-22 · **Branch:** `feat/pruefung-uhrzeit` · **Commit:** c9ac220 gegen `origin/main` (main seither nicht weitergelaufen) · **Reviewer:** Subagent `pr-reviewer` (Opus), ohne Browser

## Ausgeführt
- `npm run lint` (Prettier): grün
- `npm test` (Vitest): 13 Dateien, 294 Tests grün
- `npm run build`: grün, keine Svelte-Warnungen
- Geänderte Dateien (`git diff origin/main...HEAD --name-only`): `docs/prompts/10e_pruefung-uhrzeit.md`, `src/lib/abgaben.js`, `src/lib/abgaben.test.js`, `src/lib/components/AbgabeFormular.svelte`, `src/lib/validierung.js`, `src/lib/validierung.test.js`. **Keine Dashboard-Datei.**

## 1. Urteil
**Code: bereit für PR.** Im Code gibt es keinen Muss-Befund. Vor dem PR fehlen noch der Browser-Test und die zwei Screenshots (Akzeptanzkriterium 5). Die Doku kommt laut Rezept erst nach dem Merge von 10c.

## 2. Muss behoben werden
Im Code: nichts. Offen ist der Ablauf:
1. **Browser-Test Desktop, 375 px, Tastatur + Screenshots** `2026-12-21_10e_pruefung-zeit-leer` und `…-fehler` (Rezept Z. 23, AK Z. 36). Noch nicht gemacht, weil der Browser gerade gesperrt ist. Ohne diesen Nachweis ist das Paket nicht fertig (CLAUDE.md, Doku-Regeln).
2. **Doku nach dem Merge von 10c** (Rezept Z. 24): Neben D46 muss auch Folgendes nachgeführt werden:
   - `README.md:197` sagt «Datum und Uhrzeit (Standard 23:59)». Das stimmt für Prüfungen nicht mehr.
   - D30 (`docs/decisions.md:36`, «Standard 23:59») in D46 ausdrücklich einschränken.
   - Implementierungsplan §7 (10e fehlt dort noch), `docs/ki-einsatz.md` §5, `docs/ai-log.md`, `docs/SCREENSHOTS.md` und «Ergebnis» im Rezept (Z. 41–42).

## 3. Sollte verbessert werden (Kann)
1. **`src/lib/components/AbgabeFormular.svelte:27-32`**: Der Kommentar sagt nicht, *warum* `svelte-ignore state_referenced_locally` hier unbedenklich ist. Grund: Das Formular hat kein `use:enhance`. Nach jedem Absenden lädt die Seite neu, und die Komponente wird neu aufgebaut. `werte` ändert sich also nie, solange die Komponente lebt. Diesen Satz ergänzen, mit dem Hinweis: «Mit `use:enhance` müsste `typ`/`zeit` bei neuen `werte` nachgezogen werden.» Sonst kann Matteo das Ignorieren der Warnung schwer begründen, und ein späteres `use:enhance` bricht das Verhalten still (nach einem Fehler bliebe die alte Zeit stehen).
2. **`src/lib/abgaben.js:316-318`**: Der Kommentar «eine selbst eingetippte Zeit bleibt immer stehen» stimmt nicht ganz. Eine selbst eingetippte **23:59** wird beim Wechsel zu Prüfung geleert. Das gilt auch, wenn man eine bestehende Prüfung mit gespeicherter 23:59 auf Abgabe und zurück stellt. Das Verhalten ist vertretbar, der Kommentar sollte es aber sagen («… ausser 23:59, die nicht von der Standardzeit zu unterscheiden ist»). Eventuell dazu ein Test.
3. **`src/lib/server/db.js:325`**: `createDeadline` setzt weiterhin `zeit: STANDARD_ZEIT` als Default, auch für Prüfungen. Heute ist das harmlos, weil alle Schreibwege über `pruefeAbgabe` laufen: `abgaben/neu/+page.server.js:43`, `[id]/+page.server.js:49` und `scripts/seed.js:104`, das bei ungültigen Daten wirft. `scripts/pruefe-db.js:89-95` nutzt Typ `abgabe`. Die Regel «nie still 23:59» gilt also nur in der Validierung. Das als Grenze in D46 notieren oder in db.js kurz kommentieren. Code muss nicht geändert werden.
4. **Bestandsdaten:** Prüfungen, die vor #81 still mit 23:59 gespeichert wurden, bleiben so. Beim Bearbeiten erscheint 23:59 als gültiger Wert. In D46 kurz erwähnen (keine Migration, bewusst).
5. **Sichtbares Feedback beim Typwechsel** (`AbgabeFormular.svelte:87-95`): Das Feld leert sich, und es erscheint ein Sternchen, aber ohne Erklärung. Ein kurzer Hinweistext unter dem Feld, solange `typ === 'pruefung'` gilt, wäre klarer, z. B. «Prüfungen brauchen eine Uhrzeit». `type="time"` zeigt keinen Placeholder. Optional.
6. **`src/lib/validierung.js:88`**: Der Kommentar «Leere optionale Felder bekommen den Standardwert» steht noch über dem Block, gilt für `zeit` (Z. 91) aber nicht mehr. Der Ersatz steht in Z. 114–118. Eventuell «(Uhrzeit siehe unten)» ergänzen.
7. **Test-Lücke (klein):** Ein ungültiger Typ mit leerer Zeit ist nicht getestet. Erwartet werden ein Typ-Fehler und `zeit` = 23:59, kein Zeit-Fehler. Das wäre eine gute Erklärfrage und ein billiger Test.

## Geprüfte Randfälle (in Ordnung)
- **Bearbeiten einer bestehenden Prüfung:** `[id]/+page.svelte:19` übergibt `data.abgabe`, und `zeit` startet mit der gespeicherten Zeit. Ohne Typwechsel bleibt sie unverändert.
- **Fehlerfall mit `werte`:** Eine Prüfung mit leerer Zeit liefert `fehler.zeit`, und `werte.zeit` bleibt `''` (Test `validierung.test.js:147`). Es gibt kein `use:enhance`, darum baut der Reload die Komponente mit `form.werte` neu auf. Typ, Sternchen und leere Zeit stimmen also. Der Fehler hängt über `aria-describedby` am Feld (`Feld.svelte:39`).
- **Andere Typen:** Eine leere Zeit wird weiterhin zu 23:59 (Test Z. 167, `validierung.js:116-118`).
- **Seed:** Die einzige Prüfung in `scripts/seed-daten.js:77-79` hat `zeit: '10:15'`. `seed.js:104-116` validiert und wirft bei einem Fehler. Die Daten werden also nicht still ergänzt.
- **Svelte 5:** `$props`, `$state` und Event-Attribute (`onchange`, `oninput`) werden über `...rest` an `<select>`/`<input>` weitergereicht (`AuswahlFeld.svelte:7,22`, `Feld.svelte:20,40`). Der Build läuft ohne Warnungen.
- **Konventionen:** Die Kommentare sind deutsch, die Imports laufen über `#lib/...`. Die Tests importieren relativ, wie die übrigen Tests. Die reine Logik steht in `abgaben.js` und ist getestet.
- **Barrierefreiheit:** `required` zeigt dynamisch das Sternchen und setzt `aria-required` (`Feld.svelte:28,37`). Das Label hängt über `for`/`id`, der Fehler ist Text und nicht nur Farbe. Select und Time-Input sind native Elemente und damit per Tastatur bedienbar. Im Browser ist das noch nicht geprüft.
- **Ohne JavaScript:** Bei Prüfung bleibt die vorbelegte 23:59 sichtbar im Feld und wird so gespeichert. Das ist sichtbar und nicht «still», trotzdem eine Grenze. Sie ist im Rezept Z. 20 schon für D46 vorgesehen.

## 4. Akzeptanzkriterien (Rezept Z. 32–39)
| # | Kriterium | Status | Beleg |
|---|---|---|---|
| 1 | Typwechsel zu Prüfung leert vorbelegte 23:59, eingetippte Zeit bleibt | erfüllt (Logik), Browser offen | `abgaben.js:320-323`, `AbgabeFormular.svelte:34-37`, Tests `abgaben.test.js:782-796`. Ausnahme: eine eingetippte 23:59 (Kann 2) |
| 2 | Prüfung ohne Uhrzeit wird nie gespeichert (Fehler beim Feld, Eingaben bleiben) | erfüllt | `validierung.js:116-122`, Test `validierung.test.js:147-156`, `fail(400, { fehler, werte })` in beiden Actions |
| 3 | Andere Typen ohne Zeit → weiterhin 23:59 | erfüllt | `validierung.js:116-118`, Test `validierung.test.js:167-173` |
| 4 | Neue Logik getestet; Tests, Prettier, Build grün | erfüllt | 294/294 Tests, Prettier und Build grün |
| 5 | 375 px und Tastatur bedienbar, 2 Screenshots | nicht prüfbar / offen | Browser noch gesperrt |
| 6 | Keine Dashboard-Datei geändert | erfüllt | `git diff origin/main...HEAD --name-only` |
| 7 | D46, Fragen 32–34 und Doku nach dem Merge von 10c | offen (geplant) | siehe Muss 2 |
| 8 | PR mit `Closes #81`, Checks grün, kein Merge ohne Freigabe | offen | PR noch nicht erstellt |

## 5. Drei Fragen an Matteo (Vorschlag für Verständnisfragen 32–34)
1. `let zeit = $state(werte.zeit ?? '')` übernimmt nur den Startwert von `werte`. Warum ist das in diesem Formular trotzdem korrekt, und was müsstest du ändern, wenn du `use:enhance` einbaust?
2. Das Zeitfeld hat bei Prüfung `required`, trotzdem prüft `pruefeAbgabe` auf dem Server. Warum reicht `required` allein nicht? Denk an `novalidate`, an «ohne JavaScript» und an manipulierte Requests.
3. Was liefert `pruefeAbgabe` für `typ: 'quiz', zeit: ''`? Welche Fehler gibt es, und welchen Wert hat `werte.zeit`? Warum hängt die Reihenfolge der Prüfungen in `validierung.js:104-125` damit zusammen?
