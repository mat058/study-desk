# 07 – Dashboard mit Kennzahlen, nächsten Abgaben, Modulen und Leer-Zustand (AP 7)

**Datum:** 2026-12-01 · **Phase:** Prototype · **Issue:** #26, #32, schliesst #16 (M19)

## Ziel
Die Startseite zeigt auf einen Blick, was zählt: Überfälliges, diese Woche, Fortschritt, die nächsten fünf Abgaben und die Module des Semesters. Direkt nach dem Registrieren erscheint der Leer-Zustand M19 mit Einstieg («+ Modul hinzufügen»). Damit ist #16 vollständig.

## Kontext (relevante Dateien)
Mockup **M03** (Kopf «Hallo Matteo» + «Donnerstag, 19. November · HS26», Buttons «+ Modul» / «+ Abgabe»; vier Kennzahlkarten: Überfällig mit Zeile «MA · Übung 4 seit 1 Tag», Diese Woche «3 Abgaben» mit Warnung «Belastung hoch (≥ 3)», Fortschritt «7 / 12 Abgaben erledigt» mit Balken, Notenschnitt; «Nächste 5 Abgaben» mit Modul-Badge, Titel, Typ, «in 2 Tagen»; Modulkarten mit «2 offen» / «1 überfällig»), **M19** (Leer-Zustand: Kennzahlen 0, Willkommensbox «Willkommen bei StudyDesk Matteo 👋», Hinweis «Noch keine Abgaben – sie erscheinen hier, sobald du welche erfasst.», gestrichelte Karte «+ Modul hinzufügen»), Mockup-Review Befund 3 (M19); Plan Abschnitte 3 (`/`), 4 (`KpiKarte.svelte`, `LeerZustand.svelte`), 7 (AP 7); D26/D33 (keine toten Links); Dashboard-Platzhalter `src/routes/(app)/+page.svelte`; aus AP 5/6: `ModulKarte.svelte` (Zeile «noch keine Abgaben» wird jetzt echt), `Badge.svelte`, `abgaben.js`, `datum.js` (`heuteZuerich`, `tageBis`, `istUeberfaellig`), `semester.js` (`aktuellesSemester`).

## Vorentscheide (Chat, 01.12.)
- **Zwei DB-Aufrufe reichen** (`getModules`, `getDeadlines`), alles Weitere rechnet reine Logik in `src/lib/dashboard.js` mit Tests: `kennzahlen(abgaben, jetzt)` → `{ ueberfaellig, ersteUeberfaellige, dieseWoche, erledigt, gesamt }`; `naechsteAbgaben(abgaben, n = 5)` (nur offen/in Arbeit, nach Datum/Zeit); `relativerTag(datum, jetzt)` → «heute» / «morgen» / «in 2 Tagen» / «seit 1 Tag»; `abgabenProModul(abgaben)` → je Modul `{ offen, ueberfaellig, erledigt, gesamt, naechste }`; `wochenbereich(jetzt)` (Montag–Sonntag in Zürcher Zeit, über `datum.js`).
- **Kennzahlen**: *Überfällig* = offen/in Arbeit mit Deadline in der Vergangenheit, Zusatzzeile «MA · Übung 4 seit 1 Tag» (älteste); *Diese Woche* = offen/in Arbeit mit Deadline bis Sonntag, ab 3 rote Warnung «Belastung hoch (≥ 3)»; *Fortschritt* = erledigt / alle Abgaben des aktuellen Semesters mit Balken; *Notenschnitt* = Karte bleibt, zeigt «–» mit Untertitel «kommt mit den Noten» (Erweiterung) – wie M19, kein toter Link.
- **Datumzeile** «Dienstag, 1. Dezember · HS26» aus `heuteZuerich` (Wochentag/Monat deutsch, ohne externe Bibliothek) und `aktuellesSemester`.
- **Nächste 5 Abgaben**: Zeile = Modul-Badge · Titel (Link zu `/abgaben/[id]`) · Typ · relativer Tag (überfällige rot «seit n Tagen»); darunter Link «Alle Abgaben». Ohne Abgaben: Text aus M19.
- **Module** auf dem Dashboard: nur aktuelles Semester, kompakte `ModulKarte` mit «2 offen» / «1 überfällig» / «alles erledigt» (gleiche Logik füllt jetzt auch `/module` samt Fortschrittsbalken aus M07 – AP-5-Platzhalter «noch keine Abgaben» ersetzen); Link «Alle Module»; ohne Module gestrichelte Karte «+ Modul hinzufügen». **Kein** «Widgets anpassen» (Erweiterung, kein toter Link, D33).
- **Leer-Zustand M19** = Dashboard mit Kennzahlen 0, Willkommensbox mit Vorname (nur solange keine Module **und** keine Abgaben existieren), Hinweis statt Liste, gestrichelte Modulkarte. Schliesst #16.
- Buttons oben rechts: «+ Modul» (sekundär) → `/module/neu`, «+ Abgabe» (primär) → `/abgaben/neu`; ohne Module zeigt «+ Abgabe» den Hinweis aus AP 6.
- 375 px: Kennzahlen 2×2, Liste als Karten, Buttons untereinander.

## Auftrag
Branch: `feat/dashboard` **von `feat/abgaben`** (braucht die Abgaben; PR mit Base `feat/abgaben`, GitHub stellt nach dem Merge von AP 6 auf `main` um). Plan zuerst schriftlich, dann umsetzen:

```
Arbeitspaket 7 aus dem Implementierungsplan (#26, #32, schliesst #16). Vorentscheide stehen in docs/prompts/07_dashboard.md – halte dich daran.

1. src/lib/dashboard.js mit Vitest: kennzahlen, naechsteAbgaben, relativerTag, abgabenProModul, wochenbereich (Zeitzone über datum.js, Tests mit festen Zeitpunkten inkl. Wochenende/Jahreswechsel).
2. (app)/+page.server.js: load mit getModules + getDeadlines, Rest reine Logik; (app)/+page.svelte nach M03/M19 mit KpiKarte.svelte, Liste «Nächste 5 Abgaben», Modulkarten, Leer-Zustand; <title>.
3. ModulKarte.svelte: Zeile «x offen · nächste 22.11.» / «1 überfällig» / «alles erledigt» + Fortschrittsbalken (M07) aus abgabenProModul – auch auf /module.
4. Kennzahl-Karte Notenschnitt mit «–» und Untertitel; keine toten Links.
5. Im Browser prüfen (Desktop + 375 px): frisches Konto → M19; nach erstem Modul → Willkommensbox weg, gestrichelte Karte weg; Abgaben gestern/heute/in 2 Tagen/in 10 Tagen/erledigt → Kennzahlen und relative Tage stimmen (Zahlen gegen /abgaben nachrechnen); 3 offene diese Woche → Warnung; Links aus Liste und Karten.

Erkläre mir danach in einfachen Worten: warum die Kennzahlen im Code und nicht in der Datenbank berechnet werden, und wo «diese Woche» ohne Zeitzone falsch wäre (Netlify rechnet in UTC).
```

## Modell und Werkzeuge
- **Plan:** Opus · **Umsetzung:** laut D29 Sonnet; im autonomen Lauf vom 01.12. Opus (Abweichung mit Grund ins KI-Log) · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen** mit Grund hier notieren: Opus für Plan und Umsetzung (D38). «Diese Woche» zählt überfällige nicht mit (sonst doppelt, D40). `kennzahlen` bekommt zusätzlich die Abgaben des aktuellen Semesters für den Fortschritt. Neu `modulZeile()` für Text, Farbe und Balken der Modulkarte. Willkommensbox mit einem Satz zum nächsten Schritt. Auf dem Handy sind die nächsten Abgaben kompakte Zeilen (Typ ausgeblendet) statt Karten – mit fünf kurzen Zeilen gut lesbar (Review AP 7).
- **Commands/Skills:** Browser-Pane der Desktop-App, Subagent `pr-reviewer`; `/doku-check` und `/session-end` nicht ausgeführt (autonomer Lauf)

## Akzeptanzkriterien (#26, #32, #16)
- [x] Kennzahlen Überfällig / Diese Woche / Fortschritt stimmen mit den Daten überein (gegen `/abgaben` nachgerechnet); Warnung ab 3 offenen Abgaben diese Woche; Notenschnitt «–»
- [x] «Nächste 5 Abgaben» nur offene/in Arbeit, nach Datum, mit relativem Tag; überfällige rot
- [x] Module des aktuellen Semesters mit echten Zählern; dieselbe Logik auf `/module` (M07-Zeile + Balken)
- [x] Leer-Zustand M19 nach dem Registrieren (Kennzahlen 0, Willkommensbox, Hinweis, «+ Modul hinzufügen»); verschwindet, sobald Daten da sind → #16 kann geschlossen werden
- [x] Datumzeile in Zürcher Zeit, deutsch; keine toten Links («Widgets anpassen» weggelassen, dokumentiert)
- [x] 375 px: Kennzahlen 2×2, Liste als kompakte Zeilen (Abweichung, siehe oben)
- [x] Tests grün, Prettier sauber, `pr-reviewer` ohne offene Muss-Punkte, Originalbericht in `docs/extensions/`
- [x] Screenshots → `docs/04-prototype/screenshots/2026-12-0X_ap7_*`: `dashboard-gefuellt` (mit Überfällig + Warnung), `dashboard-leer` (M19), `dashboard-handy`, `module-liste-mit-zaehlern`
- [x] Doku: README 3.4.1 (Dashboard, Leer-Zustand M19, Mockup-Abweichungen), 3.4.2 (`dashboard.js`, Ablauf load → Logik, Zeitzone), Entscheide (Berechnung im Code, Notenschnitt-Platzhalter, kein «Widgets anpassen») in `docs/decisions.md`, KI-Log, Plan §7, `docs/SCREENSHOTS.md`, Mockup-Review M03/M19 «Ergebnis», `CLAUDE.md`-Status; PR mit `closes #16, #26, #32`
- [ ] Ich kann erklären, warum die Kennzahlen im Code berechnet werden und wo die Zeitzone zählt

## Nach der Umsetzung
1. `@agent-pr-reviewer prüfe dieses Arbeitspaket` → Befunde beheben, Originalbericht nach `docs/extensions/`
2. Browser-Test, Verständnisfrage beantworten
3. `/doku-check`, `/session-end`
4. Commits auf `feat/dashboard`, Pull Request mit Base `feat/abgaben`, Checks grün – **kein Merge**

## Ergebnis & eigene Anpassungen
- **Umgesetzt (01.12., Branch `feat/dashboard`, autonomer Lauf):** `dashboard.js` und `formatiereTagLang` mit Tests (215 insgesamt), `KpiKarte`, Dashboard nach M03/M19, Modulkarten mit Zählern auf Dashboard und `/module`, Doku (D40).
- **Im Browser geprüft:** frisches Konto → M19; nach Daten (gestern, heute, in 2/3/4/10 Tagen, erledigt, ein Modul im FS27) Kennzahlen von Hand nachgerechnet: 1 überfällig («MA · Übung 4 seit 1 Tag»), 4 diese Woche mit Warnung, Fortschritt 1/6 (nur HS26), nächste 5 in richtiger Reihenfolge mit relativen Tagen, Links zu den Abgaben; FS27-Modul nur auf `/module`; 375 px mit Kennzahlen 2 × 2.
- **Review `pr-reviewer` (Opus, Bericht `docs/extensions/2026-12-01_pr-reviewer-ap7.md`):** «erst nachbessern». Muss: «heute überfällig» statt nur rotem «heute» (mit Test) und Bericht ablegen – erledigt. Sollte, umgesetzt: Modulkarten-Überschrift als h3 auf dem Dashboard, `??=` durch ein einfaches `if` ersetzt, Belastungs-Schwelle nur in `dashboard.js`, `ModulKarte` ohne Dashboard-Import, `.nur-screenreader` einmal global in `app.css`, Tests für Sommerzeit, «heute überfällig» und unveränderte Eingabe; Kann, umgesetzt: `formatiereTagMonat`, Hinweis bei Modulen nur in anderem Semester. Offen: «1 / 6» für Screenreader, `.button`/`.balken` mehrfach (Issue).
- **Verständnisfragen:** (1) Warum werden die Kennzahlen im Code und nicht in der Datenbank berechnet? (2) Wo wäre «diese Woche» ohne Zeitzone falsch (Netlify rechnet in UTC)? – Antworten in README 3.4.2 «Dashboard».
- **Offen für Matteo:** Test-Konto `ap7-test@example.com` löschen; #16 schliesst sich mit dem Merge.
