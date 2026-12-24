# 10i – Kalender als dritte Ansicht der Termine

**Datum:** 2026-12-23 · **Phase:** Prototype (Erweiterung) · **Issue:** US-26 (Nummer im Board nachsehen) · **Vorgänger:** 10k (Noten; davor 10h und 10g Teil B) · **Entscheid:** D50

> Letzte neue Funktion vor dem Usability-Test. Danach keine neuen Funktionen mehr; die Nachfrist (#91) bleibt im Backlog.

## Ziel
Auf der Seite «Termine» wählt man zwischen **Liste | Kanban | Kalender**. Der Kalender zeigt einen Monat mit allen Terminen (Mockup M10, vereinfacht).

## Kontext
- `waehleAnsicht`, `leseFilter`, `filterParameter`, `filterAdresse` in `src/lib/abgaben.js`: `?ansicht=kalender&monat=2027-01`
- `terminArt`, `fristDatum` (10h), Typ-Icons aus `konstanten.js` (10h), Modulfarben
- `docs/03-decide/mockup-2026-11-29/2026-11-29_m10-kalender.png`

## Vorentscheide
- Selbst gebaut, keine Kalender-Bibliothek. Reine Funktion `monatsraster(monat)` in `src/lib/kalender.js` mit Tests: Woche beginnt am Montag, 5 oder 6 Wochen, Schaltjahr, Jahreswechsel.
- Zustand in der Adresse, Blättern als normale Links (‹ Heute ›), funktioniert ohne JavaScript. Ungültiger Monat → aktueller Monat in Zürcher Zeit.
- Ein Eintrag zeigt Typ-Icon, Kürzel und Titel in der Modulfarbe, Klick öffnet «Bearbeiten». Höchstens 3 pro Tag, dann «+ N weitere» (`<details>`). Überfällig und erledigt sind auch ohne Farbe erkennbar.
- «Nur Monat» steht über dem Raster («Im Januar, Datum offen»), «Termin offen» darunter. Nichts geht verloren.
- Filter Modul, Typ und Suche gelten weiter. Status-Filter wie im Kanban behandeln, im Plan begründen. Sortierung ausblenden.
- Handy: statt Raster eine Tagesliste des Monats, nur Tage mit Terminen.
- Barrierefreiheit: Raster als `<table>` mit Wochentagen als `<th>`, heute mit `aria-current="date"`.
- Nicht dabei: Wochenansicht, Drag & Drop, .ics, Unterrichtszeiten.

## Auftrag
Branch `feat/kalender`. Plan im Plan-Modus und auf Freigabe warten, Tests zuerst, Browser (Desktop, 375 px, Tastatur, ohne JavaScript), `pr-reviewer`, PR. Kein Merge ohne «merge #Nr».

## Akzeptanzkriterien
- [ ] Alle Termine des Monats am richtigen Tag, auch am Monatsrand und über den Jahreswechsel
- [ ] «Nur Monat» und «Termin offen» sichtbar
- [ ] Umschalten zwischen den drei Ansichten behält Modul, Typ und Suche
- [ ] 375 px ohne waagrechtes Scrollen
- [ ] README 4.1.5 nach Schema mit Screenshots (nur Demo-Daten), D50, Doku wie üblich

## Modell und Werkzeuge
- **Plan und Review:** Opus · **Umsetzung:** Sonnet

## Ergebnis & eigene Anpassungen
Ausgeführt am 24.12.2026 (#34). Plan mit Opus 5.6, Umsetzung mit Sonnet 5.6 (D29), Review mit `pr-reviewer` (Opus).

- Angepasst im Plan (von Matteo freigegeben, D50): Klick öffnet ein Fenster mit Status-Auswahl und Zahnrad statt direkt «Bearbeiten»; ab 3 Übungen am selben Tag eine Gruppe; andere Termine vor den Übungen.
- Beim Test dazu: Tagesliste schon unter 1024 px statt erst auf dem Handy.
- Abnahme (24.12., Matteo): auf der Deploy-Preview von PR #114 getestet, alles in Ordnung.
