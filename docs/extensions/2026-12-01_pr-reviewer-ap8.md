# Review `pr-reviewer` – AP 8 (01.12.2026)

- **Was:** Originalbericht des Subagents `pr-reviewer` (`.claude/agents/pr-reviewer.md`, Modell Opus), im autonomen Lauf (D38) von Claude Code (Opus 5.5) auf dem Branch `feat/modul-space` gestartet (Diff gegen `feat/dashboard`). Nachweis für Kapitel 4.2.2.
- **Ergebnis:** «Erst nachbessern» (Label in Name beim Badge-Link, Bericht ablegen).
- **Umgang mit den Befunden:** `docs/prompts/08_modul-space.md` (Ergebnis & eigene Anpassungen), `docs/decisions.md` D41, Commit «fix: Review-Befunde AP 8» und die Doku-Commits danach.
- Text unverändert aus der Rückmeldung des Subagents übernommen (nur die Einrückung der Rückmeldung entfernt; absolute Pfade des Entwicklungsrechners in der Dateiliste am Ende durch Repo-relative ersetzt, Repo ist öffentlich).

---

**Review AP 8 Modul-Space (#21), Branch `feat/modul-space` gegen `feat/dashboard`**

Geprüft mit `git diff feat/dashboard...feat/modul-space` (3 Commits). Selbst ausgeführt: `npm run lint` sauber, `npm test` 222/222 grün, `npm run build` erfolgreich. Die Umgebungsdatei habe ich nicht gelesen. Im Browser habe ich nichts geprüft. Für das Verhalten im Browser stütze ich mich auf deine Angaben und die Screenshots.

## 1. Urteil
**Erst nachbessern.** Es gibt einen kleinen Muss-Punkt (Barrierefreiheit beim Badge-Link). Sicherheit, `userId`-Filter, 404 und die Prüfung gegen Open Redirect sind sauber.

## 2. Muss behoben werden
1. **`src/lib/components/AbgabenTabelle.svelte:44–48`: WCAG 2.5.3 «Label in Name» (Stufe A) ist verletzt.** Das Badge ist neu ein Link. Sichtbar steht «MA», der zugängliche Name heisst aber «Modul Mathematik», weil das Kürzel `aria-hidden` ist. Wer per Sprachsteuerung «MA klicken» sagt, trifft den Link nicht. Solange das Badge kein Link war (AP 6), galt die Regel nicht. Beim Status-Button achtet ihr ausdrücklich darauf (Kommentar Z. 77).
   Fix: `<span class="nur-screenreader">Modul {abgabe.modul.kuerzel} – {abgabe.modul.name}</span>` (oder `aria-label="Modul {kuerzel} – {name} öffnen"`).
2. **Prozess (Rezept-AK, `docs/prompts/08_modul-space.md:47`):** Dieser Bericht muss noch als `docs/extensions/2026-12-01_pr-reviewer-ap8.md` abgelegt werden. Danach ist der Haken zu setzen. Der PR mit Base `feat/dashboard` steht auch noch aus.

## 3. Sollte verbessert werden
1. **`src/routes/(app)/abgaben/neu/+page.server.js:53–55`, Rücksprung nach «+ Abgabe»: Das geht einfacher und schliesst die «Bekannte Grenze» aus D41.** `createDeadline` hat bereits geprüft, dass das Modul dem User gehört, und gibt `abgabe.moduleId` zurück (`src/lib/server/db.js:320–337`). Vorschlag:
   `redirect(303, daten.zurueck ? `/module/${abgabe.moduleId}` : '/abgaben')`
   Damit fällt der zusätzliche `getModules`-Aufruf weg. Wer im Formular das Modul wechselt, landet im Space, in dem die Abgabe wirklich steht. Und die Adresse stammt aus der DB statt aus dem Formular, ein Open Redirect ist also nicht möglich. D41 und README 3.4.2 wären danach anzupassen.
2. **Workflow-Lücke beim «Bearbeiten» in der Zeile (`AbgabenTabelle.svelte:88`):** Klickt man im Space auf «Bearbeiten» einer Abgabe, führen Speichern, Löschen und Abbrechen zurück nach `/abgaben`, nicht in den Space (`src/routes/(app)/abgaben/[id]/+page.server.js:18, 51, 63`, `[id]/+page.svelte:22`). Gerade Notizen (US-14) bearbeitet man dort. Lösung nach demselben Muster wie bei «neu»: `?zurueck=1` oder ein geprüftes Feld `zurueck`, Rücksprung nach `/module/${abgabe.moduleId}`. Falls das nicht mehr in AP 8 passt, gehört es in D41 als bekannte Grenze und als Issue.
3. **`src/routes/(app)/module/[id]/+page.server.js:17–33`: Die Logik «Offen ohne überfällige» steht in der Route und ist nicht getestet.** `abgabenProModul(...)[modul._id] ?? {…}` plus Subtraktion ist für Matteo umständlich zu erklären: Man gruppiert nach Modul, nur um ein einziges Modul herauszunehmen. Vorschlag: eine reine Funktion `modulKennzahlen(abgaben, jetzt)` in `src/lib/dashboard.js`, die `{ offen, ueberfaellig, erledigt, gesamt }` direkt liefert (offen = nicht erledigt und nicht überfällig), dazu 2–3 Vitest-Fälle (leer, überfällig, «heute», erledigt). Die Konvention «reine Logik in `src/lib/*.js` mit Tests» gilt auch hier.
4. **US-06 «von jeder Abgabe aus mit einem Klick»:** Auf dem Dashboard ist das Modul-Badge in «Nächste 5 Abgaben» noch kein Link (`src/routes/(app)/+page.svelte:75–78`), und auch die Bearbeiten-Seite `/abgaben/[id]` hat keinen Link zum Space. Für Konsistenz sollte das Dashboard-Badge gleich verlinkt werden wie in der Tabelle (dann mit dem Fix aus Muss 1).

## Kann
- `src/routes/(app)/module/[id]/+page.svelte:15`: Der Kommentar «leere Teile fallen weg» stimmt nicht mehr, weil `.filter(Boolean)` entfernt wurde. Kürzel, ECTS und Semester sind Pflichtfelder (`validierung.js:58–69`), deshalb reicht es, den Satz zu streichen.
- `src/routes/(app)/abgaben/+page.server.js:53–56`: `nichtGefunden` führt auch aus dem Space nach `/abgaben`. Das ist vertretbar, könnte aber ebenfalls `ruecksprungZiel` nutzen.
- Kennzahl «Offen» zählt auch «In Arbeit» mit. Die Liste nennt das «Offen + In Arbeit». Ein Untertitel in der KpiKarte (z. B. «inkl. in Arbeit») würde Missverständnisse im Usability-Test vermeiden.
- `src/lib/abgaben.test.js:230–239`: zwei zusätzliche Fälle wären gut, nämlich eine grossgeschriebene Hex-ID und ein angehängtes `\n`. Beide werden heute korrekt abgelehnt, weil `$` in JS ohne `m`-Flag kein Zeilenende vor `\n` akzeptiert. Die Tests dokumentieren das.

## Geprüft und in Ordnung
- **Open Redirect:** `ruecksprungZiel` (`src/lib/abgaben.js:75–79`) verlangt genau `^/module/<24 hex>$` **und** ein eigenes Modul. `https://…`, `//…` und `../` werden abgelehnt (getestet). Die Funktion gibt nur den geprüften Wert zurück.
- **userId:** `getModule(userId, id)` und `getDeadlines(userId, { moduleId })` filtern nach userId (db.js:230–235, 300–303). Die Status-Action prüft `getDeadline(userId, id)`. An den Browser gehen nur ausgewählte Felder (`bereiteZeileAuf`, Destrukturierung des Moduls), keine `userId`.
- **404:** Ungültige oder fremde ID ergibt `null`, daraus `error(404)` (`module/[id]/+page.server.js:11`).
- **Toast-Regel:** Im Space gilt der Filter `status: 'alle'`, deshalb liefert `statusMeldung` `null` und es erscheint kein Toast. Das entspricht AP 6 und D41.
- **Feste Action-Adresse** `/abgaben?/status` als normales POST-Formular: funktioniert ohne JS. SvelteKit prüft die Herkunft (CSRF).
- **Validierungsfehler bei «neu»:** Das Formular postet auf die aktuelle URL mit `?modul=`, deshalb bleiben Vorauswahl und `zurueck` erhalten.
- **Struktur:** DB-Zugriff nur über `db.js`, Laden in `load`, Schreiben über Actions, Imports über `#lib`, Runes (`$props`, `$derived`). Keine toten Links: Import, Archivieren, Noten und Notizen am Modul sind weggelassen.
- **Überschriften:** h1 Modulname, h2 in den KpiKarten und h2 «Abgaben» bzw. im Leer-Zustand. Der Zustand wird nicht nur über die Farbe gezeigt (Badge «Überfällig», Titel «Überfällig»).
- **Doku:** README 3.4.1/3.4.2, D41, Plan §7, SCREENSHOTS.md (3 Bilder vorhanden und passend), Mockup-Review M08, ai-log, ki-einsatz §5 und CLAUDE.md-Status sind nachgeführt.

## 4. Akzeptanzkriterien

| AK (Rezept 08 / US-06 / US-14) | Status | Beleg |
|---|---|---|
| Space zeigt Moduldaten (Farbe, Name, Kürzel · ECTS · Semester, Dozierende) und alle Abgaben nach Datum, mit Notizen | erfüllt | `module/[id]/+page.svelte:33–45, 63–65`; `getDeadlines` sortiert (db.js:300ff.); Screenshot `2026-12-01_ap8_modul-space.jpg` |
| Mini-Kennzahlen stimmen mit der Liste überein | erfüllt (laut Code und Screenshot: 1 / 2 / 1 von 4) | `+page.server.js:17–33`; ungetestet (Sollte 3) |
| Statuswechsel bleibt im Space, ohne JS, Toast-Regel wie AP 6 | erfüllt | `AbgabenTabelle.svelte:68–76`, `abgaben/+page.server.js:89`, `abgaben.js:75–79` |
| «+ Abgabe» mit vorgewähltem Modul, danach Abgabe im Space | erfüllt, mit Einschränkung | `abgaben/neu/+page.server.js:17–24, 53–55`; bei Modulwechsel im Formular falscher Space (Sollte 1) |
| Leer-Zustand; fremde/ungültige ID → 404 mit Sidebar | erfüllt | `+page.svelte:66–74`, `+page.server.js:11`; Screenshot `…-leer.jpg`; 404 mit Sidebar nicht selbst geprüft |
| Modul-Badge in der Liste führt zum Space; Modulliste über die Karte | erfüllt, aber Badge-Name verletzt Label in Name (Muss 1); Dashboard-Badge kein Link (Sollte 4) | `AbgabenTabelle.svelte:44`, `ModulKarte.svelte:32` |
| Keine toten Links | erfüllt | `+page.svelte:1–6, 41–44` |
| 375 px bedienbar | erfüllt (Screenshot) | `…-handy.jpg`, `AbgabenTabelle.svelte:286–289`, `+page.svelte:143–157` |
| Tests grün, Prettier sauber, pr-reviewer ohne offene Muss, Bericht in `docs/extensions/` | nicht erfüllt | Tests 222/222 und Prettier grün, aber Muss 1 offen und Bericht noch nicht abgelegt |
| Screenshots `2026-12-01_ap8_*` | erfüllt | 3 Dateien in `docs/04-prototype/screenshots/` |
| Doku (README, D41, KI-Log, Plan, SCREENSHOTS, M08, CLAUDE.md) | erfüllt | Doku-Diff im Commit 68768e7 |
| US-14: Notizen im Modul-Space sichtbar | erfüllt | `AbgabenTabelle.svelte:37–39` |
| Matteo kann den Rücksprung erklären | nicht prüfbar | offen, siehe Fragen |

## 5. Drei Fragen an Matteo
1. Der Status-Button im Space schickt das versteckte Feld `zurueck=/module/<id>`. Was passiert genau, wenn jemand dieses Feld im Browser auf `https://boese.example` oder auf die ID eines Moduls eines anderen Users ändert? Welche zwei Bedingungen prüft `ruecksprungZiel` dafür?
2. Warum hat das Formular im Space `action="/abgaben?/status"` statt wie früher `action="?/status"`? Was würde mit der relativen Adresse auf `/module/[id]` schiefgehen?
3. Warum zieht `load` im Space `ueberfaellig` von `offen` ab, und warum zeigt der Statuswechsel im Space nie einen Toast, in der Liste mit Filter «Offen + In Arbeit» beim Klick auf «Erledigt» aber schon?

**Relevante Dateien:**
- src/lib/components/AbgabenTabelle.svelte
- src/lib/abgaben.js
- src/lib/abgaben.test.js
- src/routes/(app)/module/[id]/+page.server.js
- src/routes/(app)/module/[id]/+page.svelte
- src/routes/(app)/abgaben/neu/+page.server.js
- src/routes/(app)/abgaben/[id]/+page.server.js
- src/routes/(app)/+page.svelte
- docs/prompts/08_modul-space.md
