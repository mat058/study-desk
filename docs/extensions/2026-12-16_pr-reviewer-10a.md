# Review AP 10a – Kanban-Ansicht der Abgaben (`feat/kanban`)

**Datum:** 2026-12-16 · **Reviewer:** Subagent `pr-reviewer` (Opus 5.5) · **Stand:** noch nicht committete Änderungen gegen `main` plus die neuen Dateien `StatusButton.svelte`, `AbgabenKanban.svelte`, vier Screenshots `2026-12-16_10a_*` und `docs/prompts/10a_kanban.md`. Nicht geprüft: `coaching/` und `docs/prompts/10b_suche-sortierung.md`.

**Ausgeführt:** `npm run lint` grün (Prettier: «All matched files use Prettier code style!»). `npm test`: 13 Dateien, **241/241 grün**. `npm run build`: grün, Netlify-Adapter «done». Den Browser habe ich nicht selbst geprüft. Die Browser-Punkte stützen sich auf den Code, die Screenshots und das Protokoll im Rezept.

## 1. Urteil
**Bereit für PR.** Es gibt keine Muss-Punkte. Die Soll-Punkte sind klein, am besten noch vor dem PR erledigen (rund 10 Minuten).

## 2. Muss behoben werden
Keine.

Dazu habe ich gezielt geprüft:
- **Umbenennung `filterStatus`/`filterModul` → `status`/`modul`:** Nach der Umbenennung kommt keiner der alten Namen mehr in `src/` vor (grep). Die alten Tests zu `filterAdresse`, `ruecksprungZiel` und `statusMeldung` sind unverändert und grün.
  - **Liste:** Neu fehlt `status` im Formular, wenn der Wert dem Standard `aktiv` entspricht. `waehleStatusFilter(null)` ergibt wieder `aktiv`, also verhält sich die Liste gleich (`src/lib/abgaben.js:86`, `:38-40`).
  - **Modul-Space:** Es kommen `status=alle` und `modul=<id>` an (`src/routes/(app)/module/[id]/+page.svelte:24`). `zurueck` gewinnt weiterhin in `ruecksprungZiel` (`src/lib/abgaben.js:119-123`). `statusMeldung` gibt bei «alle» `null` zurück. Das Verhalten ist unverändert.
- **Benutzereingaben:** `ansicht` ist eine Whitelist (nur genau `kanban`, `abgaben.js:64-66`). `status` läuft über `STATUS_FILTER`, `modul` nur über eigene Module. Im Kanban wird `status` immer auf `alle` gesetzt (`abgaben.js:71-78`). `load` (`+page.server.js:29`) und die Action (`:91`) nutzen dieselbe Funktion. Die Abgabe wird weiterhin über `getDeadline(userId, …)` gelesen. Es gibt keine neue DB-Funktion und kein `{@html}`.

## 3. Sollte verbessert werden
1. **Implementierungsplan §4/§5 nicht nachgeführt.**
   - `docs/04-prototype/implementierungsplan.md:76` sagt noch «M04 (später M05)».
   - `:84` führt `/abgaben?ansicht=kanban` unter «Später».
   - Bei `:110` fehlen `StatusButton.svelte` und `AbgabenKanban.svelte` in der Komponentenliste.
   - Vorschlag: Zeile 76 auf «M04, M05 (10a)» ändern, Kanban aus «Später» streichen und die zwei Komponenten ergänzen.
2. **Nachweis für «+ N weitere anzeigen» fehlt.** Die Kürzung der Erledigt-Spalte ist eine bewusste Abweichung vom Rezept (D43) und wird in README 4.1.1 unter «Umsetzung» beschrieben. Auf keinem der vier Screenshots ist sie zu sehen: `2026-12-16_10a_kanban.jpg` schneidet die Erledigt-Spalte bei der 5. Karte ab. Vorschlag: einen fünften Screenshot `2026-12-16_10a_kanban-weitere.jpg` (Erledigt-Spalte mit «+ 2 weitere anzeigen», zu- und aufgeklappt) in 4.1.1 und in `docs/SCREENSHOTS.md` aufnehmen.
3. **Feldname `status` im Status-Formular ist doppeldeutig.** Im Formular, das den Status *wechselt*, bedeutet das Feld `status` den *Filter* der Liste und nicht den neuen Status (`src/lib/components/StatusButton.svelte:25-27`). Der Code ist korrekt, aber die Frage «Schickt das Formular den neuen Status mit?» liegt nahe. Vorschlag: im Kopfkommentar von `StatusButton.svelte` (Z. 6-7) einen Satz ergänzen: «`status`/`modul`/`ansicht` sind die Filter der Ansicht, nicht der neue Status – den rechnet der Server.»

## 4. Kann (optional, eher Issue/Idee)
- **Fokus nach dem Klick:** Nach dem Statuswechsel lädt die Seite neu (POST, dann 303). Fokus und Scroll springen nach oben. Auf dem Handy (Spalten untereinander) muss man nach jedem Klick wieder zur Karte scrollen. Das war in der Liste schon so und ist keine Regression. Kandidat für den Usability-Test bzw. als `idea`-Issue (z. B. Anker `#karte-<id>` im Rücksprung).
- **Ansicht geht verloren, wenn die Abgabe fehlt:** `nichtGefunden` führt immer nach `/abgaben` (`+page.server.js:71-74`). Wurde die Abgabe im Kanban in einem zweiten Tab gelöscht, landet man in der Liste statt im Kanban. Das ist ein seltener Randfall.
- **Einfachere Gruppierung:** `gruppiereNachStatus` (`abgaben.js:100-107`) nutzt `Object.fromEntries(STATI.map(...))` und `?.push`. Das ist korrekt, aber für Matteo weniger leicht zu erklären als ein festes Objekt `{ offen: [], 'in-arbeit': [], erledigt: [] }` mit `if (spalten[zeile.status]) spalten[zeile.status].push(zeile)`. Trade-off: Die jetzige Variante folgt automatisch `STATI`, die einfache muss bei einem neuen Status angepasst werden.
- **Titel-Link mit `aria-label`:** `aria-label="«…» bearbeiten"` ersetzt den sichtbaren Text (`AbgabenKanban.svelte:125`). Der Name enthält den sichtbaren Text, das ist WCAG-konform. Eine Alternative ohne `aria-label` wäre der Titel plus `<span class="nur-screenreader">&nbsp;bearbeiten</span>`. Mit `&nbsp;` tritt das Leerzeichen-Problem aus dem Rezept nicht auf.
- **Zwei Listen in der Erledigt-Spalte:** Die Karten im aufgeklappten `<details>` stehen in einer zweiten `<ul>` (`AbgabenKanban.svelte:174`). Screenreader melden also zwei Listen. Für einen Prototyp ist das unkritisch.

## 5. Akzeptanzkriterien (Rezept 10a)

| # | Kriterium | Ergebnis | Beleg |
|---|---|---|---|
| 1 | Umschalter Liste/Kanban, Ansicht in der Adresse, ohne JS, ungültiger Wert → Liste | erfüllt | Zwei Links mit `aria-current` (`+page.svelte:27-35`), Adressen aus `filterAdresse` (`+page.server.js:43-54`), `waehleAnsicht` mit Tests (`abgaben.test.js:251-259`) |
| 2 | Drei Spalten mit Zählern; Karte mit Titel, Modul, Typ, Deadline-Zustand, Prio, Status-Button; leere Spalte mit Hinweis | erfüllt | `AbgabenKanban.svelte:113-182`; Screenshots `…_kanban.jpg`, `…_kanban-modulfilter.jpg` («Keine Einträge») |
| 3 | Statuswechsel über dieselbe Action, Karte wandert, man bleibt im Kanban; Doppelklick ohne Wirkung | erfüllt (Code und Tests), Browser laut Rezept | `StatusButton.svelte:21` → `/abgaben?/status`; die Prüfung `von` bleibt (`+page.server.js:93`); Test «führt … zurück ins Kanban» (`abgaben.test.js:370-372`) |
| 4 | Modul-Filter wirkt im Kanban; Status-Filter ausgeblendet | erfüllt | `+page.svelte:70-80`; `leseFilter` erzwingt `alle` (`abgaben.js:74`); Test `abgaben.test.js:350-356` |
| 5 | Liste und Modul-Space verhalten sich wie vorher | erfüllt (Code und Tests), Browser nicht von mir geprüft | Siehe Abschnitt 2; alte Tests unverändert grün |
| 6 | 375 px: Spalten untereinander, bedienbar; Tastatur | erfüllt (Screenshot), Tastatur laut Rezept | `AbgabenKanban.svelte:308-312`; `…_kanban-handy.jpg`; nur native Links, Buttons und `<details>`; globaler `:focus-visible` (`src/app.css:98`) |
| 7 | Neue Funktionen mit Vitest getestet; Tests, Prettier, Build grün | erfüllt | 15 neue Tests (226 → 241); lint, test und build selbst ausgeführt |
| 8 | README 4.1.1 nach Schema mit Screenshot und Codestellen; D43; Doku nachgeführt | weitgehend erfüllt | Alle fünf Schema-Punkte vorhanden (`README.md:276-294`); D43, Mockup-Review M05, SCREENSHOTS, ai-log, ki-einsatz §5, Plan §7/§11, CLAUDE.md nachgeführt; **offen: Plan §4/§5 (Soll 1) und der Nachweis «weitere anzeigen» (Soll 2)** |
| 9 | Drei Verständnisfragen mit Antwort | erfüllt | `verstaendnisfragen.md`, Fragen 22–24, mit Checkbox |
| 10 | `pr-reviewer` ohne offene Muss-Punkte, Bericht abgelegt | erfüllt mit diesem Bericht | Ablage `docs/extensions/2026-12-16_pr-reviewer-10a.md` |
| 11 | PR offen, Checks grün, kein Merge | noch nicht prüfbar | Der PR ist noch nicht erstellt |

**Codestellen-Links geprüft:**
- **README 4.1.1:** `abgaben.js#L62-L114` (von `waehleAnsicht` bis `teileSpalte`), `+page.svelte#L24-L92` (Umschalter bis Tabelle) und `abgaben.test.js#L249-L378` (Kommentar «10a Kanban» bis Dateiende) stimmen genau. `+page.server.js#L22-L106` beginnt in der 3. Kommentarzeile vor `load`; inhaltlich passt es (genauer wäre `#L20-L106`).
- **`verstaendnisfragen.md`:** StatusButton Z. 17–42, `abgaben.js` Z. 68–96, 71–78 und 74 sowie die Action Z. 77–106 stimmen alle.

**Weitere Prüfpunkte:**
- **Struktur:** DB-Zugriff nur über `db`; Laden in `load`, Schreiben über die Form Action; Imports über `#lib/...`; Runes (`$props`, `$derived`).
- **Mockup:** entspricht M05 (Umschalter oben rechts, Spalten mit Zählerbadge, Karten mit Modul links und Prio rechts).
- **Abweichungen:** «nächster Status statt Weiter →», 5 Karten statt 2 sichtbar und keine Suche (folgt mit 10b) sind in D43 und im Mockup-Review dokumentiert.
- **Status nicht nur über Farbe:** im Kanban über die Spaltenüberschrift; «Überfällig» als Badge und nicht nur rot.
- **Quellen:** keine fremden Inhalte, `docs/sources.md` muss nicht nachgeführt werden.

## 6. Drei Fragen an Matteo
1. Im Formular von `StatusButton.svelte` gibt es ein verstecktes Feld `status`. Setzt der Server die Abgabe auf diesen Wert? Woher kommt der neue Status wirklich, und warum ist das sicherer? (`+page.server.js:93-95`, `abgaben.js:10-16`)
2. Jemand ruft `/abgaben?ansicht=kanban&status=erledigt&modul=<ID eines fremden Moduls>` auf. Was zeigt die Seite genau, und welche drei Funktionen sorgen dafür? (`abgaben.js:38-45`, `:64-78`)
3. `{#snippet karte(abgabe)}` und `{@render karte(abgabe)}` in `AbgabenKanban.svelte`: Womit lässt sich das aus Java oder Python vergleichen, und warum braucht es hier ein Snippet statt zweimal das gleiche `<li>`? (`AbgabenKanban.svelte:113-143`, `:165`, `:176`)

---

## Nachtrag: Umsetzung der Befunde (16.12., Claude Code)
- **Soll 1:** Implementierungsplan §4 (`/abgaben` mit M04, M05, `?ansicht=kanban`), «Später» ohne Kanban, §5 mit `AbgabenKanban.svelte` und `StatusButton.svelte` – umgesetzt.
- **Soll 2:** fünfter Screenshot `docs/04-prototype/screenshots/2026-12-16_10a_kanban-weitere.jpg` (ganzes Kanban, Erledigt mit 5 Karten und «+ 2 weitere anzeigen»), in README 4.1.1 und `SCREENSHOTS.md` aufgenommen – umgesetzt.
- **Soll 3:** Kopfkommentar in `StatusButton.svelte` erklärt, dass das Feld `status` der Filter ist, nicht der neue Status – umgesetzt (Zeilenverweis in Frage 22 auf Z. 19–44 angepasst).
- **Link-Bereich** `+page.server.js#L20-L106` korrigiert.
- **Kann-Punkte:** nicht umgesetzt; «Fokus nach dem Klick» (Anker zur Karte) als Idee für den Usability-Test vorgemerkt.
