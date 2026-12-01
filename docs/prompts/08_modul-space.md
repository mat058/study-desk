# 08 – Modul-Space: Moduldaten, Kennzahlen und Abgaben des Moduls (AP 8)

**Datum:** 2026-12-01 · **Phase:** Prototype · **Issue:** #21 (US-06, Teil von US-14)

## Ziel
Jedes Modul bekommt seinen eigenen Raum (Mockup M08): alle Infos, die Abgaben des Moduls mit Status-Button und Notizen, Mini-Kennzahlen und der direkte Weg zu «+ Abgabe» mit vorgewähltem Modul. Von der Abgaben-Liste führt das Modul-Badge in den Space (US-06: «mit einem Klick erreichbar»).

## Kontext (relevante Dateien)
Requirements US-06 (AK: Space zeigt Moduldaten, alle Abgaben nach Datum, Notizen; von Modulliste und jeder Abgabe mit einem Klick; neue Abgabe direkt im Space mit Modul vorausgewählt), US-14 (Notizen); Mockup **M08** (Kopf mit Zurück-Pfeil, Name, «PT · 6 ECTS · HS26 · Dozierende», Buttons «Semesterplan importieren», «Bearbeiten», «Archivieren»; Spalten «Abgaben» mit Checkboxen, «Notizen & To-dos», «Noten» mit «Einstellen»); Plan §3 (`/module/[id]`), §7 (AP 8). Vorhanden: minimaler Space aus AP 5 (`src/routes/(app)/module/[id]/`), `AbgabenTabelle.svelte` mit Status-Action (AP 6), `abgaben.js` (`bereiteZeileAuf`, `filterAdresse`, `statusMeldung`), `dashboard.js` (`abgabenProModul`, `modulZeile`), `KpiKarte.svelte`, `Badge.svelte`, `LeerZustand.svelte`, `/abgaben/neu?modul=<id>` (Vorauswahl aus AP 6).

## Vorentscheide (Chat, 01.12., im Auftrag «autonomer Lauf»)
- **`/module/[id]` ausbauen:** Kopf mit Modulfarbe, Name, «Kürzel · ECTS · Semester», Dozierende; Buttons «Bearbeiten» und «+ Abgabe» (→ `/abgaben/neu?modul=<id>`, Modul vorausgewählt).
- **Mini-Kennzahlen des Moduls:** offen / überfällig / erledigt (aus `abgabenProModul`, gleiche Logik wie Dashboard).
- **Liste der Abgaben des Moduls** mit Status-Button: `AbgabenTabelle` wiederverwenden (Status-Action muss danach in den Space zurückführen); **Notizen der Abgaben sichtbar** (US-14, als Zeile unter dem Titel – gibt es seit AP 6).
- **Leer-Zustand** «Noch keine Abgaben in diesem Modul» mit Button «+ Abgabe».
- **Nicht:** Noten-Overlay M15, «Einstellen», «Semesterplan importieren», «Archivieren», eigene Notizen/To-dos am Modul (Erweiterungen, keine toten Links, D33).
- **Modul-Badge in der Abgaben-Liste** führt zum Space (US-06).

## Auftrag
Branch: `feat/modul-space` **von `feat/dashboard`** (gestapelt, D38). Plan zuerst schriftlich, dann umsetzen:

```
Arbeitspaket 8 aus dem Implementierungsplan (#21; US-06, US-14). Vorentscheide stehen in docs/prompts/08_modul-space.md – halte dich daran.

1. /module/[id]/+page.server.js: load mit getModule (404 wie bisher) + getDeadlines(userId, { moduleId }); Zeilen über bereiteZeileAuf, Zähler über abgabenProModul; nur benötigte Felder an den Browser.
2. +page.svelte nach M08 (ohne Erweiterungs-Buttons): Kopf, Buttons «Bearbeiten» und «+ Abgabe», drei Mini-Kennzahlen, Liste mit AbgabenTabelle (Status-Button, Notiz), Leer-Zustand.
3. Status-Action: nach dem Klick zurück in den Space statt in die Liste (Rücksprung-Ziel geprüft, nur eigene Pfade); Toast-Regel aus AP 6 beibehalten.
4. AbgabenTabelle: Modul-Badge als Link zum Space (Name für Screenreader bleibt).
5. Tests für neue reine Funktionen (z. B. Rücksprung-Ziel prüfen).
6. Im Browser prüfen (Desktop + 375 px): Space mit Abgaben (überfällig/heute/erledigt), Statuswechsel bleibt im Space, «+ Abgabe» wählt das Modul vor, Leer-Zustand, Badge-Link aus der Liste, fremde ID → 404.

Erkläre mir danach in einfachen Worten: wie derselbe Status-Button in der Liste und im Space an den richtigen Ort zurückführt, ohne dass jemand eine fremde Adresse einschleusen kann.
```

## Modell und Werkzeuge
- **Plan:** Opus · **Umsetzung:** laut D29 Sonnet; im autonomen Lauf vom 01.12. Opus für beides (D38) · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen** mit Grund hier notieren: Opus für Plan und Umsetzung (D38). Kennzahl «Offen» zählt ohne die überfälligen (sonst doppelt). Dozierende als eigene Zeile unter dem Kopf. Nach «+ Abgabe» aus dem Space führt «Speichern» und «Abbrechen» zurück in den Space (geprüftes Feld `zurueck`, D41).
- **Commands/Skills:** Browser-Pane der Desktop-App, Subagent `pr-reviewer`; `/doku-check` und `/session-end` nicht ausgeführt (autonomer Lauf)

## Akzeptanzkriterien (US-06, US-14)
- [x] Space zeigt Moduldaten (Farbe, Name, Kürzel · ECTS · Semester, Dozierende) und alle Abgaben des Moduls nach Datum, mit Notizen
- [x] Mini-Kennzahlen offen / überfällig / erledigt stimmen mit der Liste überein
- [x] Statuswechsel im Space bleibt im Space (ohne JavaScript), Toast-Regel wie in AP 6
- [x] «+ Abgabe» öffnet das Formular mit vorgewähltem Modul; nach dem Speichern erscheint die Abgabe im Space
- [x] Leer-Zustand ohne Abgaben; fremde/ungültige ID → 404 mit Sidebar
- [x] Modul-Badge in der Abgaben-Liste führt zum Space; aus der Modulliste wie bisher über die Karte
- [x] Keine toten Links (kein Noten-Overlay, kein Import, kein Archivieren)
- [x] 375 px bedienbar
- [x] Tests grün, Prettier sauber, `pr-reviewer` ohne offene Muss-Punkte, Originalbericht in `docs/extensions/`
- [x] Screenshots → `docs/04-prototype/screenshots/2026-12-01_ap8_*`: `modul-space` (mit überfälliger und erledigter Abgabe), `modul-space-leer`, `modul-space-handy`
- [x] Doku: README 3.4.1/3.4.2, Entscheid in `docs/decisions.md`, KI-Log, Plan §7, `docs/SCREENSHOTS.md`, Mockup-Review M08, `CLAUDE.md`-Status
- [ ] Ich kann den Rücksprung des Status-Buttons erklären

## Nach der Umsetzung
1. `@agent-pr-reviewer prüfe dieses Arbeitspaket` → Befunde beheben, Originalbericht nach `docs/extensions/` (relative Pfade)
2. Commits auf `feat/modul-space`, Pull Request mit Base `feat/dashboard` – **kein Merge**

## Ergebnis & eigene Anpassungen
- **Umgesetzt (01.12., Branch `feat/modul-space`, autonomer Lauf):** Space nach M08 (Kopf, Mini-Kennzahlen, Abgaben mit Status-Button und Notiz, Leer-Zustand), `ruecksprungZiel` mit Tests (222 insgesamt), `AbgabenTabelle` für Liste und Space, Modul-Badge als Link, Rücksprung nach «+ Abgabe»; Doku (D41).
- **Im Browser geprüft:** Badge-Link aus der Liste, Kennzahlen = Liste (Offen 1, Überfällig 2, Erledigt 1/4), Statuswechsel bleibt im Space, «+ Abgabe» wählt das Modul vor und führt mit Toast zurück, Notiz sichtbar, Leer-Zustand, 404, 375 px.
- **Review `pr-reviewer` (Opus, Bericht `docs/extensions/2026-12-01_pr-reviewer-ap8.md`):** «erst nachbessern». Muss: Badge-Link mit Kürzel im Namen (WCAG «Label in Name») und Bericht – erledigt. Sollte, umgesetzt: Rücksprung nach «+ Abgabe» über das Modul aus der DB (bekannte Grenze aus D41 damit behoben), «Bearbeiten» aus dem Space führt zurück (`?von=modul`), `modulKennzahlen` als reine Funktion mit Tests, Dashboard-Badge als Link; Kann, umgesetzt: Kommentar, Untertitel «inkl. in Arbeit», zwei weitere Testfälle. Offen (Kann): roter Toast aus dem Space führt in die Liste. 224 Tests.
- **Verständnisfrage:** Wie führt derselbe Status-Button in Liste und Space an den richtigen Ort zurück, ohne dass eine fremde Adresse eingeschleust werden kann? – Antwort in README 3.4.2 «Modul-Space».
