# Review `pr-reviewer` – AP 4 (01.12.2026)

- **Was:** Originalbericht des Subagents `pr-reviewer` (`.claude/agents/pr-reviewer.md`, Modell Opus), von Claude Code (Sonnet 5.5) nach der Umsetzung auf dem Branch `feat/toast` (PR #58) gestartet. Nachweis für Kapitel 4.2.2.
- **Erster und einziger Lauf:** Ergebnis «Erst nachbessern» (ein Muss-Punkt: Quellennachweis der Icons).
- **Umgang mit den Befunden:** `docs/prompts/04_toast.md` (Ergebnis & eigene Anpassungen), `docs/ai-log.md` und `docs/ki-einsatz.md` (Eintrag 01.12.), Commits `40bf58b` (Toast vereinfacht, Test, Kommentare) und `cea758f` (Quellennachweis Icons, Doku).
- Text unverändert aus der Rückmeldung des Subagents übernommen (nur die Einrückung der Rückmeldung entfernt).

---

## Review AP 4 Toast mit Flash-Cookie (#48, D30/D36), Branch `feat/toast` gegen `main`

`npm run lint` ist sauber. `npm test` läuft mit 145 von 145 Tests grün (9 Dateien). `npm run build` mit adapter-netlify läuft ohne Fehler. `git status` ist sauber. Die `.env` habe ich nicht gelesen.

### 1. Urteil
**Erst nachbessern.** Im Code fehlt nichts Wesentliches. Es gibt einen Muss-Punkt beim Quellennachweis der Icons, und die Quellenangaben sind eine Pflicht-Anforderung. Der Fix ist klein.

### 2. Muss behoben werden
- **`docs/sources.md` (Lucide-Zeile, AP-4-Ergänzung):** Dort steht, die Pfade kämen aus `icons/circle-check.svg` und `icons/circle-alert.svg`. Diese Dateien gibt es in `docs/03-decide/mockup-review/icons/` nicht. Dort liegen nur `01-…08-*.svg`, `LICENSE-lucide.txt` und `png/`.
  - Entweder die beiden Original-SVGs aus `lucide-static` v1.84.0 dort ablegen, oder den Text korrigieren.
  - Dabei auch den Pfad in `src/lib/components/Icon.svelte:63` gegen das Original prüfen (`<path d="m16 9-5.5 5.5L8 12" />`). Der Lucide-Pfad von `circle-check`, den ich kenne, lautet `m9 12 2 2 4-4`. Ohne die Quelldatei im Repo kann ich die Übernahme nicht belegen.

### 3. Sollte verbessert werden
- **`src/routes/+layout.svelte:15-16`:** Der Kommentar «Screenreader hören die Meldung über role="status"/"alert"» stimmt so nicht ganz. Der Toast wird auf dem Server gerendert und ist beim Laden schon im HTML. Live-Regionen, die beim Laden schon gefüllt sind, lesen die meisten Screenreader nicht vor. Nur später eingefügter Inhalt wird angesagt.
  - Für einen Prototyp ist das in Ordnung. Der Kommentar und README 3.4.1 sollten es aber ehrlich sagen («wird beim Lesen der Seite gefunden; Ansage nur bei später eingefügten Meldungen, z. B. mit `use:enhance`»).
- **`docs/ai-log.md` (Eintrag 01.12.) und `docs/ki-einsatz.md:137`:** Dort steht «Review: Subagent `pr-reviewer`, Lauf folgt». Nach diesem Review die Befunde und Korrekturen nachtragen.
- **`src/lib/components/Toast.svelte:59-73` (Desktop):** Der rote Toast bleibt oben rechts fest stehen. Er kann dort Buttons im Seitenkopf verdecken, z. B. «+ Modul» in AP 5, bis man ihn schliesst. Mit AP 5 an der echten Seite prüfen.
- **`docs/prompts/04_toast.md` «Offen für Matteo»:** Der Test-User `ap4-test@example.com` ist noch in Atlas. Vor dem Merge löschen, wie nach AP 3.
- **`src/lib/server/flash.js:52`:** `parseFlash` lehnt Texte über 200 Zeichen ab. `serialisiereFlash` kürzt dagegen nach `trim()` auf 200. Das passt zusammen. Zu den Grenzen fehlt aber ein Test mit genau 200 Zeichen beim Lesen (vorhanden ist nur der Test zum Kürzen). Ein kleiner Test genügt.

### Kann
- **`Toast.svelte:18-23` (`$state.raw` und der Vergleich `geschlossenFuer !== flash`):** Das ist korrekt, aber schwer zu erklären. Warum `.raw`? Warum ein Vergleich über die Objekt-Identität? Einfachere Variante:
  - Im Toast `let offen = $state(true)`.
  - Im Root-Layout `{#key data.flash}<Toast flash={data.flash} />{/key}`.
  - Bei jeder neuen Meldung wird die Komponente neu erzeugt und ist wieder offen. Das ist ähnlich wie ein neues Objekt mit `new` in Java.
- **`flash.js:1`:** `$app/env` ist korrekt, weil `session.js` es genauso nutzt. Ein Satz im Kommentar zu `secure: !dev` würde helfen: «lokal kein https, darum nur in Produktion `secure`».

### Positiv (geprüft)
- **Struktur:**
  - `flash.js` liegt in `src/lib/server/` und hat keinen DB-Zugriff.
  - Es gibt einen Root-`load` in `src/routes/+layout.server.js:10-12`.
  - Geschrieben wird nur in Actions oder POST-Endpunkten: `registrieren/+page.server.js:29`, `login/+page.server.js:31`, `abmelden/+server.js:9`.
  - Alle Imports laufen über `#lib/...`.
  - Svelte 5 Runes (`$props`, `$state.raw`, `$derived`, `$effect`) mit Timer-Cleanup in `Toast.svelte:28-35`.
- **Sicherheit:**
  - Das Cookie ist `httpOnly`, `sameSite lax`, `path /`, `secure` in Produktion und `maxAge 60` (`flash.js:22-24`, `58-63`).
  - Löschen nutzt dieselben Optionen wie Setzen.
  - Eingaben aus dem Cookie werden streng geprüft (`parseFlash`). Die Art ist eine Whitelist, `text` ist ein String mit höchstens 200 Zeichen.
  - Ausgabe über `{flash.text}`, also escaped, kein `{@html}`.
  - Der Vorname im Login-Toast kommt aus der DB und wird ebenfalls escaped.
  - Keine Secrets im Code.
- **Bedienbarkeit:**
  - Der Status ist an Icon, Text und Rolle erkennbar, nicht nur an der Farbe.
  - Der Schliessen-Button hat `aria-label`. `focus-visible` ist gesetzt, der Fokus wird nicht weggenommen.
  - Der Skip-Link bleibt der erste Tab-Stopp, weil der Toast nach `children` steht.
  - Die Animation läuft nur ohne `prefers-reduced-motion`.
  - Auf dem Handy sitzt der Toast unter der Kopfzeile. Laut Screenshot `2026-12-01_ap4_handy-toast.jpg` bleibt der Menü-Button frei.
- **Tests:** 11 gute Fälle in `flash.test.js`: Hin und zurück, Kürzen, kaputtes JSON, Optionen, nur einmal lesbar, kaputtes Cookie wird trotzdem gelöscht.
- **Doku:** D36 in `docs/decisions.md`, README 3.4.1/3.4.2, Plan §4 und §7, `SCREENSHOTS.md` (3 Bilder plus offener Punkt für AP 5). `ki-einsatz.md` §5 enthält den Hook-Fehlalarm. Die Abweichungen sind im Rezept begründet (kein eigenes `encodeURIComponent`, `PageData` statt `LayoutData`, Reihenfolge der Tab-Stopps).

### 4. Akzeptanzkriterien (`docs/prompts/04_toast.md`)
| Kriterium | Status | Beleg |
|---|---|---|
| Komponente `Toast.svelte`, Logik in `flash.js` mit Tests | erfüllt | `src/lib/components/Toast.svelte`, `src/lib/server/flash.js`, `flash.test.js` (11 Tests) |
| Erfolg/Fehler über Icon, Text und `role`, nicht nur Farbe | erfüllt | `Toast.svelte:47-50` |
| Anzeige nach Registrieren, Login, Abmelden; AP 5/6 nutzen nur `setzeFlash` | erfüllt | `registrieren/+page.server.js:29`, `login/+page.server.js:31`, `abmelden/+server.js:9` |
| Erfolg weg nach 5 s, «×» schliesst beide; geht nach Redirect und ohne JS | erfüllt (Code), Browser-Test laut Rezept | `Toast.svelte:14, 28-39`; SSR über den Root-`load`; curl-Prüfung im Rezept beschrieben, von mir nicht wiederholt |
| Handy: verdeckt Menü-Button/Inhalt nicht dauerhaft | erfüllt | `Toast.svelte:114-122`, `app.css` `--kopfzeile-hoehe`, Screenshot Handy |
| Screenshots Dashboard, `/login`, Handy | erfüllt | `docs/04-prototype/screenshots/2026-12-01_ap4_*.jpg` (JPG statt PNG, im Rezept begründet) |
| Matteo kann Post/Redirect/Get und Lesen/Löschen im `load` erklären | nicht prüfbar | Antwort laut Rezept in README 3.4.2; mündlich prüfen (Fragen unten) |
| Doku: README, D36, sources, KI-Log, Plan §7, ki-einsatz mit Hook-Fehlalarm | teilweise erfüllt | Der Icon-Nachweis in `sources.md` verweist auf fehlende Dateien (Muss); der Review-Lauf ist im ai-log noch «folgt» |

### 5. Drei Fragen an Matteo
1. Warum kann die Action die Meldung nicht einfach mit `return { meldung: '…' }` zurückgeben, wenn danach `redirect(303, '/')` folgt? Was macht der Browser zwischen den beiden Anfragen, und wie überbrückt das Cookie diese Lücke?
2. In `liesFlash` (`flash.js:67-73`) wird das Cookie gelöscht, bevor geprüft wird, ob es gültig ist. Warum ist diese Reihenfolge richtig? Was würde passieren, wenn man ein kaputtes Cookie stehen liesse? Warum braucht `cookies.delete` dieselben Optionen wie `cookies.set`?
3. Im Toast steht `geschlossenFuer !== flash` (`Toast.svelte:23`). Warum erscheint der Toast nach dem Schliessen wieder, sobald eine neue Meldung kommt, aber nicht bei einer Navigation innerhalb der App ohne neue Meldung? Wie würdest du das mit `{#key}` und einem einfachen `offen`-Boolean lösen?

Relevante Dateien:
- /Users/matteo/Developer/ZHAW/study-desk/src/lib/server/flash.js
- /Users/matteo/Developer/ZHAW/study-desk/src/lib/server/flash.test.js
- /Users/matteo/Developer/ZHAW/study-desk/src/lib/components/Toast.svelte
- /Users/matteo/Developer/ZHAW/study-desk/src/lib/components/Icon.svelte
- /Users/matteo/Developer/ZHAW/study-desk/src/routes/+layout.svelte
- /Users/matteo/Developer/ZHAW/study-desk/src/routes/+layout.server.js
- /Users/matteo/Developer/ZHAW/study-desk/docs/sources.md
- /Users/matteo/Developer/ZHAW/study-desk/docs/ai-log.md
- /Users/matteo/Developer/ZHAW/study-desk/docs/ki-einsatz.md
