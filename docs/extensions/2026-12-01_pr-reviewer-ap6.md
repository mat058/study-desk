# Review `pr-reviewer` – AP 6 (01.12.2026)

- **Was:** Originalbericht des Subagents `pr-reviewer` (`.claude/agents/pr-reviewer.md`, Modell Opus), im autonomen Lauf (D38) von Claude Code (Opus 5.5) auf dem Branch `feat/abgaben` gestartet (Diff gegen `docs/ap5-abschluss`). Nachweis für Kapitel 4.2.2.
- **Ergebnis:** «Erst nachbessern» (ein Code-Punkt, zwei Doku-Punkte).
- **Umgang mit den Befunden:** `docs/prompts/06_abgaben.md` (Ergebnis & eigene Anpassungen), `docs/decisions.md` D39, Commit `57e4492` und die Doku-Commits danach.
- Text unverändert aus der Rückmeldung des Subagents übernommen (nur die Einrückung der Rückmeldung entfernt; absolute Pfade des Entwicklungsrechners in der Dateiliste am Ende durch Repo-relative ersetzt, Repo ist öffentlich).

---

## Review AP 6 Abgaben (`feat/abgaben` gegen `docs/ap5-abschluss`)

**Ausgeführt:** `npm run lint` ist sauber (Prettier). `npm test`: 12 Dateien, 200 Tests grün. `npm run build` läuft ohne Warnungen durch. `svelte-check` meldet 0 Warnungen, also keine a11y-Hinweise. Die 362 Fehler darin betreffen das ganze Projekt (`$types` und implizite `any`), sind schon vorher da gewesen und gehören zu #49, nicht zu AP 6. `.env` habe ich nicht gelesen. `git status` ist sauber.

### 1. Urteil
**Erst nachbessern.** Es geht um einen kleinen Code-Punkt (Feedback beim Statuswechsel) und die fehlende KI-Doku. Sicherheit und Struktur sind gut.

### 2. Muss behoben werden
1. **Statuswechsel ohne sichtbares Feedback, wenn die Zeile verschwindet.** Betroffen sind `src/routes/(app)/abgaben/+page.server.js:73-81`, D39 und README 3.4.1.
   - Im Standardfilter «Offen + In Arbeit» ist das der häufigste Fall: «In Arbeit» wird zu «Erledigt», die Zeile ist danach einfach weg. Im Filter «Erledigt» passiert dasselbe mit «Erledigt» zu «Offen». Es gibt keinen Toast und keinen Hinweis.
   - Die Begründung in D39 («die Zeile ändert sich sichtbar») stimmt nur beim Filter «Alle». Die Projektregel «Jede Form: sichtbares Feedback» ist damit verletzt.
   - Einfache Lösung: `setzeFlash` nur dann aufrufen, wenn der neue Status nicht mehr zum aktuellen Filter passt. Zum Beispiel: «‹Übung 4› ist erledigt – sichtbar unter Status ‹Erledigt›». Die Prüfung geht mit `filtereAbgaben([{...abgabe, status: neu}], filter).length === 0`. D39 und README danach anpassen.
2. **KI-Doku für AP 6 fehlt.** `docs/ai-log.md` hat keinen Eintrag zu AP 6, `docs/ki-einsatz.md` §5 hat keine Zeile zu AP 6. Beides verlangt CLAUDE.md nach jedem AP, ebenso das Rezept-Kriterium «Doku … KI-Log».
   - In beiden Einträgen muss die Modell-Abweichung nach D38 stehen (Opus für Plan und Umsetzung).
3. **Rezept unvollständig.** In `docs/prompts/06_abgaben.md` sind Zeile 42 («Commands/Skills: nach der Ausführung eintragen») und Zeile 66 («Ergebnis & eigene Anpassungen») noch leer.
   - Ausserdem fehlt der Originalbericht dieses Reviews in `docs/extensions/`. Vorschlag: `2026-12-01_pr-reviewer-ap6.md`.

### 3. Sollte verbessert werden
1. **Modul-Auswahl wählt unbemerkt das erste Modul.** Betroffen ist `src/lib/components/AbgabeFormular.svelte:27-29`.
   - Wenn `werte.moduleId` gesetzt ist, aber nicht in `modulOptionen` vorkommt, verschwindet «Bitte wählen …». Der Browser zeigt dann das erste Modul an. Das passiert, wenn das Modul in einem zweiten Tab gelöscht wurde, oder bei einer manipulierten ID.
   - Der Fehler «Bitte ein Modul wählen.» steht zwar beim Feld, aber ein zweites Absenden speichert die Abgabe beim falschen Modul.
   - Lösung: die Bedingung `modulOptionen.some((o) => o.wert === werte.moduleId)` verwenden.
2. **Die Begründung für den Status-Button stimmt nur halb.** Betroffen sind `+page.server.js:57-59`, README 3.4.2 («Ablauf des Status-Buttons») und D39.
   - Der Satz «zwei schnelle Klicks gehen der Reihe nach weiter» stimmt nicht als Vorteil. Ein Doppelklick springt zwei Schritte weit (Offen → Erledigt).
   - Ein veralteter Tab setzt einen anderen Status als den, den der Button verspricht (`aria-label` «Wechseln zu In Arbeit»).
   - Das Sicherheitsargument stimmt (kein eingeschleuster Wert). Vorschlag: ein verstecktes Feld `von` mit dem angezeigten Status mitschicken. Der Server schaltet nur weiter, wenn der gespeicherte Status gleich `von` ist. Das bleibt sicher, und ein doppelter Klick ändert nichts mehr. Sonst wenigstens den Kommentar und die Doku korrigieren.
3. **Man sieht dem Status-Button nicht an, dass er klickbar ist.** Betroffen ist `AbgabenTabelle.svelte:55-67` (Screenshot Liste).
   - Er sieht genau aus wie die Prio-Badges daneben. Im Mockup M04 hat er ein ▾.
   - Für den Usability-Test lohnt sich ein kleines Zeichen wie «Offen ›» oder «↻», sonst finden Testpersonen US-12 nicht.
4. **Farben doppelt belegt.** Betroffen sind `AbgabenTabelle.svelte:48` und `Badge.svelte:35-41`.
   - Das Badge «Heute» hat dieselben Farben wie Prio «Mittel». «Überfällig» hat dasselbe Rot wie Prio «Hoch», nur mit Rand.
   - Der Text ist eindeutig, aber in einer Zeile mit «Heute» und «Mittel» ist das optisch verwirrend. Vorschlag: eine eigene Variante `heute`, zum Beispiel in Akzent- oder Blauton.

### Kann (optional)
- **Handy-Karten und Screenreader:** In `AbgabenTabelle.svelte:208ff` verliert die Tabelle unter 768 px durch `display: block` in manchen Browsern ihre Tabellen-Semantik, und der Kopf ist versteckt. Ein Screenreader liest dann «MA, Übung, 30.11.26» ohne Spaltennamen. Möglich: eine versteckte Beschriftung pro Zelle oder `role`-Attribute.
- **Modul-Badge nur mit Kürzel:** In `AbgabenTabelle.svelte:38` zeigt das Badge nur «MA». `modul.name` wird zwar mitgeliefert, aber nicht benutzt. Ein `title` oder ein versteckter Text mit dem Modulnamen würde helfen.
- **Konstante doppelt:** `src/lib/datum.js:58` und `:79` definieren `MS_PRO_TAG` je lokal. Einmal oben in der Datei reicht.
- **Doppelter Code:** `nichtGefunden()` steht zweimal (`abgaben/+page.server.js:51`, `abgaben/[id]/+page.server.js:16`), die `.button`-Styles stehen in mehreren Seiten. Das kann später aufgeräumt werden.
- **Nicht ganz eindeutige Fehlermeldung:** In `abgaben/[id]/+page.server.js:45-48` kann `null` aus `updateDeadline` auch heissen, dass die Abgabe gerade erst gelöscht wurde. Dann erscheint «Bitte ein Modul wählen.» statt des roten Toasts. Das passiert sehr selten, deshalb nur Kann.
- **Abweichung vom Mockup nicht notiert:** Löschen steht nicht wie in M06 links in der Knopfzeile, sondern in einem eigenen roten Bereich darunter. Das ist sinnvoll und gleich wie bei den Modulen, steht aber nicht in der Mockup-Review-Zeile M06.

**Geprüft und in Ordnung:**
- `userId` kommt immer aus `locals.user.id`, und alle DB-Funktionen filtern danach.
- Fremde `moduleId` lehnt `db.js:322/346` ab (`modulGehoertUser`).
- Die Status-Action nimmt nur die ID entgegen und rechnet den nächsten Status selbst aus.
- Die Filterwerte (aus der Adresse und den versteckten Feldern) prüfen `waehleStatusFilter` und `waehleModulFilter` gegen eine Liste erlaubter Werte. Das Redirect-Ziel kommt nur aus geprüften Werten, eine Weiterleitung auf fremde Seiten ist nicht möglich.
- Es geht keine `userId` an den Browser (`bereiteZeileAuf`, der `load` in `[id]` gibt nur ausgewählte Felder zurück, es gibt einen Test dazu).
- Kein `{@html}`. Die Modulfarbe läuft über `sichereFarbe`.
- 404 kommt über `error(404)` und `(app)/+error.svelte`.
- Die Zürcher Zeit ist getestet, inklusive 23:30 UTC.
- Der Seed schützt vor Duplikaten über Titel und Modul-ID. Beide sind Strings, der Vergleich stimmt also.
- Die Segment-Auswahl besteht aus echten Radio-Buttons in einem `fieldset`/`legend` und hat einen Fokus-Rahmen.
- Der Status-Button erfüllt «Label in Name».

### Verständlichkeit für Matteo
- `+page.server.js:23` mit `Promise.all` und Destrukturierung: Zwei `await` nacheinander sind leichter zu erklären und reichen für einen Prototyp.
- `+page.server.js:31` mit `new Map(module.map(...))`: Bei fünf Modulen genügt `module.find((m) => m._id === abgabe.moduleId)` in `bereiteZeileAuf`.
- `abgaben.js:14` mit `(stelle + 1) % werte.length`: Matteo sollte den Modulo-Trick erklären können. Sonst ein einfaches `if/else` über drei Fälle.
- `abgaben.js:73` mit `?.label ?? wert`: Matteo sollte beide Operatoren benennen können, oder man schreibt es als `if`.
- `Badge.svelte`: `style:--badge-farbe` und `{@render children()}` sind Svelte-5-Spezialitäten, die im Kommentar kurz erklärt werden sollten.

### 4. Akzeptanzkriterien (Rezept 06)

| Kriterium | Status | Beleg |
|---|---|---|
| Pflichtfelder, Standardwerte, Fehler beim Feld, Eingaben bleiben, fremdes Modul abgelehnt | erfüllt (mit Sollte 1) | `validierung.js:83-132`, `neu/+page.server.js:41-48`, `db.js:322/346`, Screenshot `abgabe-neu-fehler` |
| Toast nach Speichern, in der Liste, nach Neuladen noch da; Bearbeiten vorausgefüllt; Löschen nur nach Rückfrage, mit Toast | erfüllt (Neuladen nur laut Browser-Test des Aufrufers) | `[id]/+page.server.js:50,62`, `[id]/+page.svelte:19,31-36`, Screenshots |
| Statuswechsel mit einem Klick, ohne JavaScript; erledigte Zeilen ausgegraut | teilweise: Funktion erfüllt, aber kein Feedback, wenn die Zeile verschwindet (Muss 1) | `AbgabenTabelle.svelte:30,55`, `+page.server.js:60-82` |
| Überfällig rot und mit Badge; «x von y · Semester»; Filter per GET; «Keine Einträge» | erfüllt | `abgaben.js` (`deadlineZustand`, `zaehleEintraege`), `+page.svelte:46-69`, Screenshots |
| Ohne Module ein Hinweis; Leer-Zustand ohne Abgaben | erfüllt | `neu/+page.svelte:25-36`, `+page.svelte:24-43` |
| Fremde oder ungültige ID → 404 mit Sidebar; roter Toast | erfüllt | `[id]/+page.server.js:24-25,16-19`, `(app)/+error.svelte` |
| Modul löschen nennt die Anzahl (D30) | erfüllt | Screenshot `modul-loeschen-mit-abgaben` |
| 375 px: Karten, alles bedienbar | erfüllt | Screenshot `abgaben-handy`, `AbgabenTabelle.svelte:208ff` |
| Seed legt die Abgaben an, zweiter Lauf ohne Duplikate | nicht prüfbar (Matteo führt aus); Logik und Daten getestet | `scripts/seed.js:52-82`, `seed-daten.test.js` |
| Tests grün, Prettier, Bericht in `docs/extensions/` | teilweise: 200 grün, Prettier sauber, Bericht fehlt | Muss 3 |
| 8 Screenshots `2026-12-01_ap6_*` | erfüllt | `docs/04-prototype/screenshots/`, `docs/SCREENSHOTS.md` |
| Doku: README 3.4.1/3.4.2, Entscheide, Plan §7/§9, Mockup-Review, CLAUDE.md | teilweise: alles da ausser KI-Log und `ki-einsatz.md` §5 | Muss 2 |
| Matteo kann den Statuswechsel erklären | nicht prüfbar | Fragen unten |
| US-09: Erfassen < 30 s | nicht prüfbar (Usability-Test) | – |
| US-10: Änderungen auch auf Dashboard und Modul-Space sichtbar | nicht prüfbar (AP 7/8) | – |

### 5. Drei Fragen an Matteo
1. Du klickst in der Liste auf «Offen». Welche Daten schickt der Browser an welche Adresse? Was machen danach `getDeadline`, `naechsterStatus`, `updateDeadline` und `redirect(303, …)`? Und warum braucht es dafür kein JavaScript?
2. Warum schickt das Formular nur die ID und nicht den neuen Status? Was passiert bei einem Doppelklick oder wenn ein zweiter Tab veraltet ist? Wie würde ein verstecktes Feld `von` das ändern?
3. Jemand ändert im Browser das versteckte Feld `filterModul` auf eine fremde Modul-ID, oder er schickt beim Speichern eine fremde `moduleId`. Welche Funktion (Datei und Zeile) verhindert in beiden Fällen den Zugriff, und was sieht der User danach?

### Relevante Dateien
- src/routes/(app)/abgaben/+page.server.js
- src/lib/components/AbgabeFormular.svelte
- src/lib/components/AbgabenTabelle.svelte
- src/lib/components/Badge.svelte
- src/lib/abgaben.js
- src/lib/datum.js
- docs/prompts/06_abgaben.md
- docs/ai-log.md
- docs/ki-einsatz.md
