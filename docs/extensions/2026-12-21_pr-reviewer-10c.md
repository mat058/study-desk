# pr-reviewer: 10c Dashboard (#77), 21./22.12.2026

Subagent `pr-reviewer` (Opus). Geprüft: Branch `feat/dashboard-naechste` gegen `origin/main`, Commits 9bf1d53, 114d963, 4e4838a. Zusammenfassung des Berichts (die Fragen an Matteo stehen am Ende).

**Prüfung:** `npm run lint`, `npm test` (299/299) und `npm run build` grün.

**Urteil:** Am Code muss nichts behoben werden; bereit für den PR, wenn der Bericht abgelegt ist und die 375-px-Lücke ehrlich offen bleibt.

## Muss
1. Bericht ablegen: erledigt (diese Datei).
2. 375 px nicht belegt (zum Zeitpunkt des Berichts nur 757 px, Fenster im Browser-Werkzeug mindestens 500 px). Haken blieb offen, Matteo sollte vor dem Merge in den Chrome-DevTools prüfen. **Erledigt, siehe Nachtrag.**

## Soll (Stand der Umsetzung)
1. Zwei gleiche h2 «Überfällig» (Kennzahlkarte und Block): **offen, bewusst nicht geändert**, weil die Screenshots und D45 den Namen «Überfällig» zeigen; Kandidat für ein Issue (z. B. «Überfällige Abgaben»).
2. Zeilenangaben der Verständnisfragen 29–31 um eine Zeile zu lang: korrigiert (Z. 39–44, 103–110, 54–56, Link Z. 112).
3. Breite des Desktop-Bilds (1568 px) gegen «1920 px» in der Doku: klargestellt (Viewport 1920 px, Bild skaliert).
4. Datum 22.12. im Bild gegen 21.12. im Dateinamen: in `docs/SCREENSHOTS.md` erklärt.
5. Rezept: «Abweichungen: keine» widersprach der Liste darunter: angepasst.
6. «Zusatzzeile» doppelt belegt: in `KpiKarte.svelte` und `dashboard.js` auf «Untertitel» bzw. `zusatz` vereinheitlicht.
7. Haken im Rezept: gesetzt, ausser 375 px und PR.

## Kann (nicht umgesetzt)
- `ueberfaelligeAbgaben` läuft zweimal (in `kennzahlen` und im Load); korrekt, nicht teuer.
- `sortiereNachFrist` (dashboard.js) und `nachFrist` (abgaben.js) machen dasselbe: Kandidat für ein Refactor-Issue.
- `wochenText` hängt am Format «DD.MM.» von `formatiereTagMonat` (durch Tests abgedeckt).
- Mauszeiger in zwei Screenshots sichtbar.

## Positiv
Keine `userId` an den Browser, weiterhin zwei Datenbank-Aufrufe; «Überfällig» nicht nur über die Farbe; leere Zustände korrekt verzweigt; Tests decken das Rezept ab; Svelte-5-Snippets korrekt; Doku nachgeführt.

## Fragen an Matteo (zum Verständnis)
1. `+page.server.js`: Was passiert ohne `?.` bei `naechste[0]?.datum`, wenn es keine kommende Abgabe gibt? Warum reicht `naechste[0]` für die nächste Frist nach der Woche, wenn `dieseWoche` 0 ist?
2. `zeile` ist eine Funktion in einer Variablen für `.map(zeile)`: Wie sähe das in Java aus (`Function<…>`)? Warum gehört `relativ` nicht in `bereiteZeileAuf`?
3. `+page.svelte` prüft `k.ueberfaellig > 0`, nicht `data.ueberfaellige.length > 0`: Wann wären die Werte verschieden (`UEBERFAELLIG_ANZAHL`)?

## Nachtrag 22.12.2026: 375 px geprüft

Matteo hat die Handy-Ansicht bei **375 px** in den Chrome-DevTools selbst geprüft (nichts abgeschnitten) und `docs/04-prototype/screenshots/2026-12-21_10c_dashboard-handy.jpg` durch sein eigenes Bild bei 375 px ersetzt. Damit ist der Muss-Punkt 2 erledigt; Rezept, README, `SCREENSHOTS.md`, KI-Log und PR-Beschreibung sind nachgeführt. Der Bericht oben bleibt als damaliger Stand unverändert; der Review selbst konnte 375 px nicht prüfen.
