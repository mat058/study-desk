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
- **Abweichungen** mit Grund hier notieren: _nach der Umsetzung_
- **Commands/Skills:** _nach der Ausführung eintragen_

## Akzeptanzkriterien (US-06, US-14)
- [ ] Space zeigt Moduldaten (Farbe, Name, Kürzel · ECTS · Semester, Dozierende) und alle Abgaben des Moduls nach Datum, mit Notizen
- [ ] Mini-Kennzahlen offen / überfällig / erledigt stimmen mit der Liste überein
- [ ] Statuswechsel im Space bleibt im Space (ohne JavaScript), Toast-Regel wie in AP 6
- [ ] «+ Abgabe» öffnet das Formular mit vorgewähltem Modul; nach dem Speichern erscheint die Abgabe im Space
- [ ] Leer-Zustand ohne Abgaben; fremde/ungültige ID → 404 mit Sidebar
- [ ] Modul-Badge in der Abgaben-Liste führt zum Space; aus der Modulliste wie bisher über die Karte
- [ ] Keine toten Links (kein Noten-Overlay, kein Import, kein Archivieren)
- [ ] 375 px bedienbar
- [ ] Tests grün, Prettier sauber, `pr-reviewer` ohne offene Muss-Punkte, Originalbericht in `docs/extensions/`
- [ ] Screenshots → `docs/04-prototype/screenshots/2026-12-01_ap8_*`: `modul-space` (mit überfälliger und erledigter Abgabe), `modul-space-leer`, `modul-space-handy`
- [ ] Doku: README 3.4.1/3.4.2, Entscheid in `docs/decisions.md`, KI-Log, Plan §7, `docs/SCREENSHOTS.md`, Mockup-Review M08, `CLAUDE.md`-Status
- [ ] Ich kann den Rücksprung des Status-Buttons erklären

## Nach der Umsetzung
1. `@agent-pr-reviewer prüfe dieses Arbeitspaket` → Befunde beheben, Originalbericht nach `docs/extensions/` (relative Pfade)
2. Commits auf `feat/modul-space`, Pull Request mit Base `feat/dashboard` – **kein Merge**

## Ergebnis & eigene Anpassungen
_wird nach der Umsetzung ausgefüllt_
