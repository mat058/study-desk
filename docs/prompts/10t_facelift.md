# 10t – Facelift der App

**Datum:** 2026-12-30 · **Phase:** Validate (vor dem Einfrieren) · **Issue:** #132

## Ziel
Die App wirkt neben der neuen Landingpage alt. Sie bekommt einen moderneren Look, **kein Redesign**: Aufbau, Adressen und Abläufe bleiben. Fertig vor dem Einfrieren am Samstag, 2. Januar, damit der neue Look getestet wird.

## Kontext
- Vorlage: Figma, Seite «3 Facelift», Zeile «Idee E · Finale Fassung» ([Dashboard](https://www.figma.com/design/XofFCUkretdp9KRkDgiZRn?node-id=64-6)). Bilder in `docs/03-decide/mockup-facelift/`: alle 62 Seiten der fünf Ideen unter `alle-ideen/` (Export von Matteo aus Figma), dazu der Vergleich `2026-12-30_facelift_00-vier-ideen.png`. Matteo hat aus vier Ideen (A Nebel, B Klar, C Wald, D Weich) D als Basis gewählt und angepasst.
- Branch `feat/facelift` von `origin/main` (`3054276` oder neuer). Dieses Rezept und die Bilder liegen uncommittet im Hauptordner und gehören in den ersten Commit. `coaching/` und `Claude outputs/` nicht anfassen.
- Bei Widerspruch gilt die App: Was im Mockup fehlt (z. B. der Block «Überfällig» auf dem Dashboard, Registrieren, Import, Datenschutz, Handy), bleibt bestehen und bekommt nur den neuen Look.

## Auftrag (je Teil ein Commit; Tests zuerst bei B und C)

**A – Look (vor allem `src/app.css`)**
1. Tokens: Fläche `#e6eeea`, Karte `#ffffff`, Text `#17211c`, gedämpft `#4d5a53`, Linie `#e3e9e6`, Feldrand `#cfd8d3`, neutral `#dbe6e0`. Sidebar `#193428` und Akzent `#347858` bleiben. **Links direkt auf der Fläche in `#285e45`**, der Akzent erreicht dort nur 4.48:1.
2. Neue Tokens statt fester Werte: Radius Karte 20 px, Feld 12 px, Knopf/Etikett/Umschalter rund (999 px); Schatten Karte `0 1px 2px rgba(15,42,30,.06), 0 6px 20px rgba(15,42,30,.07)`. Karten ohne grauen Rahmen; die Löschkarte behält den roten.
3. Sidebar schwebend: 16 px Abstand zum Rand, Radius 24 px, aktiver Eintrag `#a3d1b9` mit Text `#193428`. Auf dem Handy bleibt sie die Kopfzeile wie heute, ohne Abstand.
4. Titel 28 px, Laufweite −0.02em. Links ohne Unterstrich, wenn sie allein stehen; im Fliesstext mit.
5. Übergänge 150 ms für Farbe und Schatten bei Knöpfen, Karten und Zeilen; aus bei `prefers-reduced-motion`. Fokusrahmen bleibt überall sichtbar.
6. Landingpage und Login: nur Knopf- und Kartenradius angleichen, Foto und Texte bleiben.

**B – Dashboard**
7. **Fünf kleinere Blöcke** in einer Reihe: Überfällig, Diese Woche, Fortschritt, Lernzeit diese Woche, Notenschnitt. `LernzeitKarte` fällt weg, der Block zeigt Total und, falls ein Ziel gesetzt ist, Balken und «63 % von 10 h». Unter 1100 px drei Spalten, auf dem Handy zwei; keine Lücke am Schluss (letzter Block über die Restbreite).
8. Farben der Blöcke: `#fdeeee`, `#e8f0fd`, `#e0f1e8`, `#fdf1d8`, `#f0eafd`. Mit 0 Überfälligen bleibt der Block neutral weiss, sonst sieht «0» nach Fehler aus.
9. **Alle Blöcke sind Links** mit Pfeil oben rechts: Überfällig → Liste mit Status «Überfällig» · Diese Woche → Liste · Fortschritt → Kanban · Lernzeit → `/lernzeit` · Notenschnitt → `/noten`. Adressen über `filterParameter`, nicht von Hand.
10. **Modulkarten in der Farbe des Moduls:** `color-mix(in srgb, <Farbe> 22%, white)`, ohne Farbbalken links, Kürzel als weisses Etikett, Fortschritt in der Modulfarbe. Alle sieben Farben geprüft: gedämpfter Text mindestens 5.4:1, Rot mindestens 4.8:1.

**C – Überfällig und Verpasst (ändert D52)**
11. «Vorbei» heisst neu **«Verpasst»** und ist rot wie «Überfällig»: unerledigte Prüfungen und Präsentationen in der Vergangenheit. Abgaben und Übungen bleiben «Überfällig». Interner Name `vorbei` darf bleiben. Präsenzpflicht im Kalender: ohne Etikett, nur ausgegraut.
12. Neuer Status-Filter **«Überfällig»** in `STATUS_FILTER`. Er zeigt Überfälliges **und** Verpasstes (Entscheid Matteo). `filtereAbgaben` braucht dafür die Zeit als Parameter; die Regel kommt aus `deadlineZustand`, keine zweite Berechnung.
13. **Zahl und Liste stimmen überein:** Block «Überfällig», der eigene Block darunter und die Kennzahl im Modul zählen beides. Zeile im Block: «DB · Quick Check 2 verpasst» bzw. «SWE · Übung 6 seit 2 Tagen» (das Älteste). Modulkarte: «1 überfällig · 3 offen» bzw. «1 verpasst · 2 offen», nichts doppelt zählen.

**D – Weniger Text**
14. Unterzeilen unter dem Titel weg bei Termine (Liste, Kanban), Kalender, Module, Lernzeit und im Modul. Auf dem Dashboard bleibt das Datum. Für Screenreader die Trefferzahl nach dem Filtern weiterhin melden (`role="status"`, `nur-screenreader`).
15. Kürzel, ECTS, Semester, Dozierende und E-Mail stehen im Modul neu unter «Infos zum Modul», zusammen mit Sprache, Präsenzpflicht und Notizen. Die Karte gibt es damit immer.
16. Lernzeit: Das Wochenziel steht beim Balken («63 % von 10 h»).

**E – Module unter «Alle»**
17. Semester als `<details>`: das neuste ist offen, ältere sind zu und lassen sich aufklappen (geht ohne JavaScript). Zugeklappt steht «FS26 · 2 Module», offen nur «HS26».

**Nicht umsetzen:** Waldfoto in der App (Idee C), Dunkelmodus, neue Seiten.

## Dokumentation
- D66: vier Ideen, Wahl D als Basis, Anpassungen von Matteo, verworfene Ideen mit Grund; Nachtrag bei D52 («Verpasst») und D57 (Farben).
- README 3.3 (Mockup-Iteration mit dem Bild der vier Ideen), 3.4.1 (neuer Look, Screenshots von Dashboard, Liste, Kanban, Kalender, Modul, Lernzeit, Noten ersetzen), betroffene Teile von Kap. 4. KI-Log, `ki-einsatz.md`, `SCREENSHOTS.md`, `prompts/README.md`.
- Bilder: fiktive Daten, in Figma mit Claude gebaut; das Bild mit den vier Ideen enthält das Foto von Martin Porter (Unsplash) → `sources.md`.
- Testplan und Testaufgaben vom 29.12. auf neue Wörter und Wege prüfen («Verpasst», Blöcke als Links, fehlende Zählzeilen).

## Modell und Werkzeuge
- **Plan:** Opus (Plan-Modus, `opusplan`) · **Umsetzung:** Sonnet · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen:** Raster wechselt unter 1280 px (statt 1100 px) auf drei Spalten; Modul-Etikett ohne Rand

## Akzeptanzkriterien
- [ ] Alle Seiten bei 1440, 1024 und 390 px geprüft, auch Registrieren, Import-Vorschau, Datenschutz, Leer-Zustände und Fehlermeldungen
- [x] Jeder Block führt an den richtigen Ort; Zahl «Überfällig» = Anzahl Zeilen in der gefilterten Liste
- [x] Verpasste Prüfung erscheint als «Verpasst», nach «Erledigt» verschwindet sie aus Block und Filter
- [ ] Kontrast mindestens 4.5:1, Fokus sichtbar, Tastatur und ohne JavaScript geprüft
- [x] Tests, Lint und Build grün; ein PR, kein Merge ohne «merge #Nr»

## Ergebnis & eigene Anpassungen
Umgesetzt am 30.12. (A, C, B, D, E in dieser Reihenfolge, weil B den Filter aus C verlinkt). Tests (866), Lint und Build grün; Sichtprüfung bei 390, 1024, 1280 und 1440 px mit fiktiven Daten in Headless-Chrome. Tastaturfokus sichtbar; ohne JavaScript geprüft am Server-HTML (Blöcke sind Links, Filter und `<details>` kommen fertig vom Server), nicht durch Bedienen mit abgeschaltetem JavaScript. Die Import-Vorschau wurde nicht angesehen (kein KI-Aufruf), nur die Import-Startseite.

Nachbesserung von Matteo im PR: Sidebar am Rand anliegend statt schwebend (256 px, grössere Einträge), keine Pfeile in den Blöcken (Auftrag A3 und B9 damit überholt). Gemessen bei 1280, 1440 und 1920 px: fünf Blöcke in einer Reihe, Titel und Zahlen einzeilig, Tabellenzeilen gleich hoch; nur die Zeile mit Modul und Termintitel bricht bei 1280 px um.

Nachträge aus Sichtprüfung und Review: Umbruch der Blöcke, Typ-Umschalter am Handy, runde Ecken in der Notenkarte, «Nichts überfällig.» bei leerem Filter.
