# 10e – Prüfung: Uhrzeit nicht mit 23:59 vorbelegen (Verbesserung aus dem Usability-Test)

**Datum:** 2026-12-21 · **Phase:** Validate → Prototype · **Issue:** #81 (P5, Schwere 1)

> Parallel zu 10c (Session A, Dashboard). Keine Dashboard-Dateien ändern. Reserviert: D46, Verständnisfragen ab 32. README, ai-log und übrige Doku erst, wenn 10c gemergt und `main` geholt ist.

## Ziel
Bei Typ «Prüfung» ist die Uhrzeit nicht mit 23:59 vorbelegt, und ein leeres Feld wird nie still als 23:59 gespeichert. Im Kurztest fiel TP2 auf, dass 23:59 für Prüfungen nicht passt.

## Kontext (relevante Dateien)
- `src/lib/validierung.js` (`pruefeAbgabe`: leere Zeit wird still zu `STANDARD_ZEIT`) und `validierung.test.js`
- `src/lib/abgaben.js` und `abgaben.test.js`
- `src/lib/components/AbgabeFormular.svelte` (Typ-Select, Zeitfeld)
- `src/lib/konstanten.js` (`STANDARD_ZEIT`, bleibt für die anderen Typen)

## Vorentscheide
- **Server:** Leere Zeit wird nur bei Typ ≠ Prüfung zu 23:59. Bei Prüfung Fehler «Bitte die Uhrzeit der Prüfung eingeben.»; kein «ganztägig» ohne Zeit (würde Sortierung, `istUeberfaellig` und Anzeige betreffen).
- **Formular:** `typ` und `zeit` als `$state`. Wechsel zu Prüfung leert eine vorbelegte 23:59; Wechsel weg setzt 23:59 ein, wenn das Feld leer ist. Eingetippte Zeiten bleiben immer. Bei Prüfung Pflicht-Sternchen.
- Regel als reine Funktion `zeitNachTypwechsel(neuerTyp, zeit)` in `abgaben.js`.
- Ohne JavaScript greift nur der Server (Grenze, in D46 notieren).

## Auftrag
Branch `feat/pruefung-uhrzeit`. Tests zuerst (`validierung.test.js`, `abgaben.test.js`), dann `validierung.js`, `abgaben.js`, `AbgabeFormular.svelte`. Im Browser prüfen (Desktop, 375 px, Tastatur), Screenshots `2026-12-21_10e_pruefung-zeit-leer` und `…-fehler`. `pr-reviewer`, PR mit `Closes #81`, kein Merge ohne «merge #Nr».
Nach dem Merge von 10c: D46, Verständnisfragen 32–34, README 3.5, Auswertung Kap. 7, Implementierungsplan §7, `docs/prompts/README.md`, `docs/SCREENSHOTS.md`, `docs/ki-einsatz.md` §5, `docs/ai-log.md`, Status in `CLAUDE.md`.

## Modell und Werkzeuge
- **Plan:** Opus (Plan-Modus, `opusplan`) · **Umsetzung:** Sonnet · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen:** _keine_ (Modell und Modus nach der Plan-Freigabe auf Sonnet 5.5 umgestellt)
- **Commands/Skills:** `pr-reviewer`, Browser-Werkzeug; `/doku-check` und `/session-end` nicht ausgeführt

## Akzeptanzkriterien
- [ ] Typwechsel zu Prüfung leert vorbelegte 23:59, eingetippte Zeit bleibt
- [ ] Prüfung ohne Uhrzeit wird nie gespeichert (Fehler beim Feld, Eingaben bleiben)
- [ ] Andere Typen ohne Zeit → weiterhin 23:59
- [ ] Neue Logik getestet; Tests, Prettier, Build grün
- [ ] 375 px und Tastatur bedienbar, 2 Screenshots
- [ ] Keine Dashboard-Datei geändert
- [ ] D46, Fragen 32–34 und Doku nach dem Merge von 10c
- [ ] PR mit `Closes #81`, Checks grün, kein Merge ohne Freigabe

## Ergebnis & eigene Anpassungen
Umgesetzt wie im Plan, PR #89. Ergänzungen:
- **Handy-Fund von Matteo (375 px):** «Modul» und «Typ» ragten bei langem Modulnamen aus dem Formular; behoben mit `minmax(0, 1fr)` und `select { width: 100%; min-width: 0 }`, eigener Commit.
- **Review:** kein Muss-Punkt; zwei Kommentare korrigiert, ein Test für den ungültigen Typ ergänzt. Nicht umgesetzt: Hinweistext unter dem Zeitfeld.
- **Offen (D46, Grenze 3):** Nach dem Wechsel weg von «Prüfung» bleibt die alte Fehlermeldung stehen, bis erneut gespeichert wird.
- Doku erst nach dem Merge von 10c (#86) nachgeführt.
