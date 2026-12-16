# Autonomer Lauf AP 6–9 (01.12.2026)

**Auftrag:** AP 6, 7, 8 und 9 nacheinander vollständig umsetzen (Code, Tests, Browser-Test Desktop + 375 px, Screenshots, Doku, `pr-reviewer`, PR), ohne Merge, als gestapelte PRs (D38). **Modell:** Opus 5.5 für Plan und Umsetzung (Abweichung von D29, Grund «autonomer Lauf ohne Modellwechsel», D38). **Ergebnis:** alle vier APs umgesetzt, jeder mit Review-Bericht in `docs/extensions/`; nichts gemergt, nichts auf `main` gepusht, nichts in Atlas gelöscht.

## 1 PRs in Merge-Reihenfolge

Die PRs bauen aufeinander auf. Reihenfolge einhalten; nach jedem Merge die Base des nächsten PR auf `main` umstellen (GitHub macht das beim Löschen des gemergten Branches meist selbst). Erst dann baut Netlify eine Deploy-Preview, und die CI läuft gegen `main`.

| # | PR | Branch → Base | Inhalt |
|---|---|---|---|
| 1 | [#61](https://github.com/mat058/study-desk/pull/61) | `docs/ap5-abschluss` → `main` | Doku: AP 4 und 5 als gemergt nachgeführt |
| 2 | [#62](https://github.com/mat058/study-desk/pull/62) | `feat/abgaben` → `docs/ap5-abschluss` | AP 6 Abgaben (#22–#25, D39) |
| 3 | [#63](https://github.com/mat058/study-desk/pull/63) | `feat/dashboard` → `feat/abgaben` | AP 7 Dashboard (#26, #32, #16, D40) |
| 4 | [#64](https://github.com/mat058/study-desk/pull/64) | `feat/modul-space` → `feat/dashboard` | AP 8 Modul-Space (#21, D41) |
| 5 | [#65](https://github.com/mat058/study-desk/pull/65) | `feat/ci-demo` → `feat/modul-space` | AP 9 CI + Demo-Konto (#49, #38, D42) |

## 2 Je Arbeitspaket

### AP 6 Abgaben (PR #62, D39)
- **Gebaut:** `/abgaben` mit Tabelle (unter 768 px Karten), Status-Button pro Zeile (Offen › In Arbeit › Erledigt, ohne JavaScript), Filter Status und Modul per GET mit Button «Anzeigen», Zähler «X von Y»; `/abgaben/neu` (mit `?modul=` vorgewählt) und `/abgaben/[id]` (Bearbeiten, Löschen mit Rückfrage); Badges für Modul, Priorität und Zustand (überfällig/heute); Seed mit zwölf Abgaben relativ zu heute. 31 neue Tests.
- **Review:** «erst nachbessern» → Toast, wenn die Zeile aus dem Filter fällt; Schutz gegen Doppelklick (`von`); «›» am Status-Button; Modul-Auswahl ohne stille Vorauswahl.
- **Offen / Grenzen:** Suche, Typ-Filter, Sortierung nach Priorität, Kanban = Erweiterungen (Plan §9). Spaltennamen fehlen in den Handy-Karten. Doppelte Button-/Balken-Styles in mehreren Komponenten (Refactor-Kandidat).

### AP 7 Dashboard (PR #63, D40)
- **Gebaut:** Kennzahlen Überfällig / Diese Woche (Warnung ab 3) / Fortschritt / Notenschnitt-Platzhalter, «Nächste 5 Abgaben» mit relativem Tag, Modulkarten des aktuellen Semesters mit Zähler und Fortschrittsbalken (auch in `/module`), Leer-Zustand M19 mit Willkommensbox. Alles im Code gerechnet (`src/lib/dashboard.js`, Zürcher Zeit). 18 neue Tests.
- **Review:** «erst nachbessern» → «heute überfällig» (gleicher Tag, Uhrzeit vorbei), einfacherer Code ohne `??=`, Badge-Links.
- **Offen / Grenzen:** Notenschnitt erst mit der Erweiterung Noten; «Widgets anpassen» bewusst weggelassen; Screenreader liest «1 / 6» beim Fortschritt wörtlich.

### AP 8 Modul-Space (PR #64, D41)
- **Gebaut:** `/module/[id]` als Space (M08): Moduldaten, Mini-Kennzahlen Offen (inkl. in Arbeit, ohne überfällige) / Überfällig / Erledigt, alle Abgaben des Moduls mit Status-Button und Notiz; «+ Abgabe» und «Bearbeiten» führen zurück in den Space; Modul-Badge in Liste und Dashboard verlinkt den Space. Rücksprung geprüft mit `ruecksprungZiel` (kein Open Redirect). 4 neue Tests.
- **Review:** «erst nachbessern» → Label in Name beim Badge-Link, Rücksprung über das Modul aus der DB, Rücksprung aus «Bearbeiten», `modulKennzahlen` getestet.
- **Offen / Grenzen:** Notizen am Modul, Noten, Import, Archivieren = Erweiterungen; im Space gibt es beim Statuswechsel keinen Toast (Filter «Alle», die Zeile bleibt sichtbar).

### AP 9 CI + Demo-Konto (PR #65, D42)
- **Gebaut:** `.github/workflows/ci.yml` (Prettier, Vitest, Build; Node 22 und 24; nur Platzhalter `DB_URI`); `scripts/seed.js --demo` legt `demo@studydesk.example` mit Passwort aus `DEMO_PASSWORT` an und füllt es; README «Testzugänge» und Kap. 4.2.4; Deployment-Check auf der Live-Seite. 2 neue Tests (226 gesamt).
- **Review:** «vor dem PR nachbessern» → Demo-Passwort aus der Umgebungsdatei statt von der Kommandozeile (sonst in der Shell-History), einfachere Passwortprüfung, Passwort wird in Fehlermeldungen maskiert. **CI auf PR #65 grün** (Node 22 und 24, 34 s).
- **Offen / Grenzen:** Die leere Zeile `DEMO_PASSWORT=` fehlt noch in `.env.example` (für den Agenten gesperrt, Matteo). `svelte-check` meldet 408 Fehler und ist nicht in der CI (#49 bleibt offen). #38 bleibt offen, bis das Demo-Konto angelegt und der Passwortweg im README steht. Nicht umgesetzt (Kann aus dem Review): `timeout-minutes`/`concurrency` in der CI, Testabsatz in README 3.4.2 als Liste. Deploy-Preview #61 ist durch Netlify «Team protection» gesperrt; der Agent hat sich nicht angemeldet. Getestete Version mit Tag ist nicht Teil dieses Laufs (AP 11).

## 3 Verständnisfragen (Antworten in README 3.4.2)

> **Beantwortet am 16.12.2026 (Rezept 09b):** alle zwölf Fragen mit Antwort und Codestelle in [docs/04-prototype/verstaendnisfragen.md](../04-prototype/verstaendnisfragen.md) (Fragen 10–21).

1. **AP 6:** Wie funktioniert der Status-Button ohne JavaScript (Formular pro Zeile, Action, `redirect`)?
2. **AP 6:** Warum schickt das Formular nur ID und `von`, nicht den neuen Status, und was passiert bei einem Doppelklick?
3. **AP 6:** Was verhindert eine fremde `moduleId` oder ein manipuliertes `filterModul`?
4. **AP 7:** Warum werden die Kennzahlen im Code und nicht in der Datenbank berechnet?
5. **AP 7:** Wo wäre «diese Woche» ohne Zeitzone falsch (Netlify rechnet in UTC)?
6. **AP 7:** Warum kommt die `userId` nie in den Browser (`bereiteZeileAuf`)?
7. **AP 8:** Wie führt derselbe Status-Button in Liste und Space an den richtigen Ort zurück, ohne dass eine fremde Adresse eingeschleust werden kann (`ruecksprungZiel`)?
8. **AP 8:** Warum zieht der Space die überfälligen von «Offen» ab, und warum gibt es dort beim Statuswechsel nie einen Toast?
9. **AP 9:** Was prüft die CI genau, und warum gehören keine echten Zugangsdaten in den Workflow?
10. **AP 9:** Warum kommt das Demo-Passwort aus der Umgebungsdatei und nicht aus dem Code, dem README oder der Kommandozeile?
11. **AP 9:** Was würde in der CI passieren, wenn eine Seite schon beim Build (Prerendering) Daten aus `db.js` laden würde?
12. **AP 9:** Du führst `seed.js --demo` ein zweites Mal mit einem anderen Passwort aus – mit welchem meldest du dich danach an?

## 4 Test-Konten zum Löschen (Matteo, `scripts/loesche-test-user.js`)
`ap4-test@example.com`, `ap5-test@example.com`, `ap5-test2@example.com` (falls noch da), `ap6-test@example.com`, `ap6-test2@example.com`, `ap7-test@example.com`. Das Demo-Konto `demo@studydesk.example` bleibt.

## 5 Was Matteo testen und erledigen soll
1. PRs der Reihe nach prüfen (Abschnitt 1); nach jedem Merge die Deploy-Preview des nächsten PR durchklicken (Desktop und Handy) und `gh pr checks` abwarten.
2. CI-Screenshot ist erledigt (PR #65, `docs/extensions/2026-12-01_ci-actions-gruen.jpg`); bei jedem PR `gh pr checks` abwarten.
3. Seed für das eigene Konto zweimal laufen lassen (keine Duplikate). Dann `DEMO_PASSWORT=…` in die Umgebungsdatei eintragen, die leere Zeile `DEMO_PASSWORT=` in `.env.example`, und `node --env-file=.env scripts/seed.js --demo` ausführen (ebenfalls zweimal). Mit dem Demo-Konto anmelden und das Dashboard als Screenshot sichern.
4. Im README «Testzugänge» den Bereitstellungsweg des Demo-Passworts eintragen (nicht das Passwort selbst).
5. Test-Konten aus Abschnitt 4 löschen.
6. Durchklicken: Abgabe anlegen (auch aus dem Space), Status mehrfach wechseln (Toast nur, wenn die Zeile aus dem Filter fällt), Filter, Bearbeiten und Löschen aus Liste und Space, Dashboard-Kennzahlen gegen die Liste nachzählen.

## 6 Nachtrag: Merge-Lauf (01.12.2026, abends)

Matteo hat die fünf PRs im Chat freigegeben («merge #61, merge #62, merge #63, merge #64, merge #65»). Alle sind gemergt (20:42–20:54 UTC), vor jedem Merge waren die Deploy-Preview und ab #65 die CI grün. Production ist nach dem letzten Merge geprüft (Build-Zeit in `/_app/version.json` 16 s nach dem Merge, `/login` 200, Sicherheits-Header gesetzt, geschützte Seiten 303 → `/login`).

- **Geschlossene Issues:** #22, #23, #24, #25 (mit #62), #16, #26, #32 (mit #63), #21 (mit #64). Offen bleiben #38 (Demo-Konto anlegen, Passwortweg im README), #49 (`svelte-check`) und #66 (kleine Grenzen aus den Reviews).
- **Was schiefging:** `gh pr merge 61 --delete-branch` hat den Branch `docs/ap5-abschluss` gelöscht, und GitHub hat #62 (Base = dieser Branch) **geschlossen** statt auf `main` umzustellen. Behoben: Branch auf demselben Commit wieder angelegt, #62 geöffnet, Base `main`, Branch wieder gelöscht. Ab #63 wurde die Base des nächsten PR **vor** dem Merge umgestellt.
- **Leere Commits:** Netlify baut nach einem Base-Wechsel keine Preview (auch nicht nach Schliessen/Öffnen). Darum hat jeder der Branches #62–#65 einen leeren Commit `chore: Deploy-Preview … auslösen` bekommen; er ändert keine Datei.
- **Lehre für spätere gestapelte PRs:** zuerst die Base des nächsten PR auf `main` stellen, dann den vorherigen mit `--delete-branch` mergen, dann mit einem neuen Commit die Preview auslösen.

