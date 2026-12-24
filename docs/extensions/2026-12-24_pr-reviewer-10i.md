# pr-reviewer zu 10i «Kalender» (24.12.2026)

Subagent `pr-reviewer` (Opus), geprüft mit `git diff origin/main...HEAD`: Lint, 649 Tests und Build sauber; nicht selbst im Browser getestet. Umsetzung der Befunde: Sonnet 5.6.

**Urteil:** erst nachbessern (ein Punkt).

| Befund | Umgang |
|---|---|
| **Muss:** Wechsel auf «In Arbeit» (oder zurück) hatte im Kalender keine sichtbare Rückmeldung: kein Zeichen, kein Toast | Behoben: Zeichen ◐ im Eintrag, Status im Text für Screenreader |
| Einträge zwischen 768 und 1023 px kleiner als 44 px | Behoben: Grenze 1023 px |
| «Keine Termine im …» auch, wenn nur der Filter alles ausblendet | Behoben: «für diesen Filter» |
| Name `ansicht` doppelt, Kommentar «zwei Links» | Behoben |
| `teileTag` und `kalender && {…}` schwer zu erklären | Behoben: vereinfacht |
| US-26: Akzeptanzkriterien nicht abgehakt | Behoben |
| «Vorbei» ist im Raster nur an der grauen Schrift erkennbar | Offen: Im Fenster und für Screenreader steht der Zustand als Text; das Rezept verlangt das Zeichen nur für überfällig und erledigt |
| «+ Termin» führt nicht zurück in den Kalender-Monat | Offen, Idee |

Die freigegebenen Abweichungen (Fenster, Übungsgruppe) und die Tagesliste unter 1024 px sind laut Review umgesetzt und in D50 begründet.

## Verständnisfragen
1. Wie findet `monatsraster` den ersten Montag, und warum läuft die Schleife mit `wochen.length < 5 || datum <= letzter`? Was passiert im Februar 2027?
2. Du änderst im Januar 2027 den Status einer Übung in einer Gruppe. Wie kommst du in denselben Monat zurück, und warum ist die Gruppe danach offen?
3. Warum prüft der Server `monat` und `ansicht` nochmals, obwohl die Links von der App kommen? Was ergibt `?ansicht=kalender&monat=2027-13`?
