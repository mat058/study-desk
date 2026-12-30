# Implementierungsplan StudyDesk (Übung 11)

**Stand:** 29.11.2026 · **Phase:** Prototype · **Grundlage:** Mockup ([Export 29.11.](../03-decide/mockup-2026-11-29/)), Workflows ([Flowcharts](../03-decide/workflows/)), Requirements ([User Stories, MoSCoW, Datenmodell](../01-understand/2026-11-12_requirements.md)), [Mockup-Prüfung](../03-decide/mockup-review/README.md), Entscheide D10–D26

Dieser Plan ist die Vorlage für die Arbeit in Claude Code. Er wird dort im Plan-Modus pro Arbeitspaket verfeinert; Abweichungen werden hier und in `docs/decisions.md` nachgeführt.

## 1 Ziel und Massstab

Ziel ist die Note 6. Die Punkte kommen aus dem Bewertungsraster, darum richtet sich die Reihenfolge danach:

| Kriterium (Punkte) | Was das für den Code heisst |
|---|---|
| Kernfunktionalität & technische Qualität (15) | Hauptworkflow läuft end-to-end, Daten aus MongoDB laden, erfassen, bearbeiten, löschen; klare Struktur (DB nur in `db.js`, `load` + Form Actions, Komponenten) |
| Nutzerzentrierung & Bedienbarkeit (15) | Oberfläche nach Mockup, einheitliche Muster, sichtbares Feedback nach jeder Aktion, Leer-Zustände, verständliche Fehlermeldungen |
| Vorgehen (15) | Jeder Schritt hat ein Issue, einen Branch, einen PR und einen Doku-Eintrag |
| Evaluation (10) | Bis W14 eine getestete Version separat deployt, mit Git-Tag |
| Doku & Video (5) | README 3.4 mit Screenshots der fertigen App, KI-Einsatz in Kap. 6 |
| Erweiterungen (40) | Erst wenn der Mindestumfang stabil läuft (D13) |

**Regel:** Mindestumfang zuerst vollständig und sauber, dann Should, dann Erweiterungen.

## 2 Mindestumfang (Übung 11) und wie StudyDesk ihn erfüllt

| Anforderung | Umsetzung |
|---|---|
| Klar definierter Hauptworkflow, von «Start» bis «erledigt» | Abgabe erfassen → in der Liste sehen → Status «Offen → In Arbeit → Erledigt» → Fortschritt im Dashboard |
| Weitere Workflows (optional) | Registrieren/Anmelden, Modul anlegen/bearbeiten/löschen |
| Übersichtsseite mit Daten aus der DB | Abgaben-Liste, Dashboard, Module |
| Seite zum Erfassen/Bearbeiten | Abgabe-Formular, Modul-Formular |
| SvelteKit 3 mit Komponenten | siehe Abschnitt 5 |
| Persistenz mit MongoDB | Collections `users`, `sessions`, `modules`, `deadlines` |
| Git/GitHub | Branch pro Issue, PR, Conventional Commits |
| Deployment | Netlify, automatisch bei Push auf `main` |
| Gute Bedienbarkeit, sichtbares Feedback | Toast nach jeder Form Action, Fehler direkt beim Feld, Leer-Zustände |

## 3 Technische Entscheide für die Umsetzung

| Thema | Entscheid | Entscheid-Nr. |
|---|---|---|
| Styling | Eigenes CSS: Design-Tokens als CSS-Variablen in `src/app.css`, Styles pro Komponente; kein Bootstrap | D24 |
| Login | Selbst gebaut: Passwort-Hash mit `scrypt` (Node `crypto`), Session-ID im httpOnly-Cookie, Sessions in MongoDB, Schutz über `hooks.server.js` | D25 |
| Routen | Zwei Layout-Gruppen: `(auth)` ohne Sidebar, `(app)` mit Sidebar und Login-Pflicht | D26 |
| Formulare | Eigene Seiten statt Modal (`/abgaben/neu`, `/abgaben/[id]`) mit derselben Formular-Komponente; Modal über der Liste als späterer Feinschliff | D26 |
| Sidebar | Zeigt nur Bereiche, die es schon gibt (keine toten Links) | D26 |
| Feedback nach Weiterleitung | Flash-Cookie: Action setzt eine kurze Meldung, `src/routes/+layout.server.js` (Root, nicht `(app)`) liest und löscht sie, `Toast` im Root-Layout zeigt sie an (Post/Redirect/Get, funktioniert auch ohne JavaScript) | D30, D36 |
| Datum und Zeit | `datum` als `'YYYY-MM-DD'`, `zeit` als `'HH:MM'` (Standard `23:59`, wie im Mockup M06); «überfällig», «diese Woche», «in X Tagen» werden in `Europe/Zurich` berechnet, nicht in der Server-Zeit (Netlify = UTC) | D30 |
| Modul löschen | Abgaben des Moduls werden mit gelöscht; die Rückfrage nennt die Anzahl («3 Abgaben werden mit gelöscht») | D30 |
| Datenbank pro Umgebung | Name der DB über die Variable `DB_NAME` (Standard `studydesk`); die getestete Version (AP 11) bekommt eine eigene DB `studydesk-test` | D30 |
| Abmelden | `src/routes/abmelden/+server.js` mit POST und Weiterleitung (keine eigene Seite) | D30 |
| Sprache | JavaScript, Kommentare auf Deutsch, einfach vor clever | CLAUDE.md |

### Design-Tokens (aus dem Mockup)

| Token | Wert | Verwendung |
|---|---|---|
| `--farbe-sidebar` | `#193428` (bis 29.12.: `#1c3a32`) | Sidebar-Hintergrund |
| `--farbe-akzent` | `#347858` (bis 29.12.: `#2f7d6d`) | Primär-Buttons, Links, aktiver Menüpunkt |
| `--farbe-icon` | `#a3d1b9` (bis 29.12.: `#9fd3c7`) | Icons in der Sidebar |
| `--farbe-flaeche` | `#f4f4f5` | Seitenhintergrund |
| `--farbe-karte` | `#ffffff` | Karten, Tabellen |
| `--farbe-fehler` / `--farbe-fehler-bg` | dunkles Rot / `#fee2e2` | Fehler, Überfällig, Löschen |
| `--farbe-erfolg-bg` | helles Grün | Erfolgsmeldungen |
| Schrift | Inter (SIL OFL, bereits in `sources.md`), Fallback `system-ui` | alles |
| Radius / Abstand | 6–8 px / Raster 4 px | Karten, Buttons, Felder |

Genaue Werte beim Bau aus der Figma-Datei übernehmen (Seite «0 Komponenten»).

## 4 Routen

| Route | Gruppe | Mockup | Inhalt | `load` / Actions |
|---|---|---|---|---|
| `/willkommen` | – | M22 | Landingpage (D65), öffentlich; `/` führt unangemeldet hierher | `load`: Angemeldete zu `/` |
| `/login` | (auth) | M01 | Anmelden | Action `default`: prüfen, Session setzen |
| `/registrieren` | (auth) | M02 | Konto erstellen | Action `default`: validieren, User anlegen, anmelden |
| `/abmelden` | – | Sidebar | `+server.js`, nur POST | Session löschen, Cookie löschen, zu `/login` |
| `/` | (app) | M03, M19 | Dashboard: Kennzahlen, nächste 5 Abgaben, Module; Leer-Zustand | `load`: Kennzahlen, Abgaben, Module |
| `/abgaben` | (app) | M04, M05 (10a) | Liste oder Kanban (`?ansicht=kanban`, D43), Suche, Typ-Filter, Sortierung (10b, D44), Statuswechsel vor und zurück (#74), «X von Y», Badge «Überfällig» | `load`; Action `status` |
| `/abgaben/neu` | (app) | M06 | Formular | Action `default`: validieren, erstellen |
| `/abgaben/[id]` | (app) | M06, M14 | Formular bearbeiten, Löschen mit Rückfrage | `load` (404 bei fremder ID); Actions `speichern`, `loeschen` |
| `/module` | (app) | M07 | Modulkarten | `load` |
| `/module/neu` | (app) | M09 | Formular | Action `default` |
| `/module/[id]` | (app) | M08 | Modul-Space: Infos + Abgaben des Moduls | `load` |
| `/module/[id]/bearbeiten` | (app) | M09 | Formular, Löschen | Actions `speichern`, `loeschen` |

Später (Should/Could): `/kalender`, `/lernzeit`, `/noten`, `/archiv`, `/einstellungen`.

## 5 Struktur und Komponenten

```
src/
  app.css                      Design-Tokens, Grundstile, Schrift Inter (woff2 in static/fonts)
  app.d.ts                     Typ für locals.user und Flash-Meldung (Editor-Hilfe, auch für JS)
  hooks.server.js              Session-Cookie lesen, expiresAt selbst prüfen → event.locals.user
  lib/
    server/
      db.js                    einziger Ort mit DB-Zugriff (alle CRUD-Funktionen)
      auth.js                  Passwort hashen/prüfen, Session-ID erzeugen (kein DB-Zugriff)
      session.js               Session starten/beenden, User aus dem Cookie laden (Cookie-Regeln an einer Stelle)
    validierung.js             reine Funktionen: Abgabe, Modul, Registrierung prüfen (mit Tests)
    datum.js                   heuteZuerich, istUeberfaellig, formatiereDatum, tageBis (mit Tests, Zeitzone Europe/Zurich)
    konstanten.js              Listen für Typ, Status, Priorität, Modulfarben (eine Quelle für Validierung und Formulare)
    flash.js                   Flash-Meldung setzen/lesen (Cookie)
    (lib/module.js             reine Hilfen für Modulseiten: Statistik, Semesterauswahl, Kürzel-Eindeutigkeit, Texte (AP 5, mit Tests))
    components/
      Sidebar.svelte           eine Sidebar für alle Seiten, aktiver Punkt aus der Route
      Icon.svelte              Lucide-Icons als SVG (Quelle: docs/03-decide/mockup-review/icons)
      Toast.svelte             Erfolg/Fehler nach Form Actions
      Badge.svelte             Modul-, Prio- und Status-Badges
      KpiKarte.svelte          Kennzahl im Dashboard (AP 7; Logik in lib/dashboard.js)
      LeerZustand.svelte       Hinweis + Aktion, wenn keine Daten da sind
      AbgabenTabelle.svelte    Liste der Abgaben
      AbgabenKanban.svelte     Kanban der Abgaben, drei Spalten (10a, D43)
      StatusButton.svelte      Status-Formular mit Zurück-Knopf (#74), gemeinsam für Liste, Kanban und Modul-Space (10a)
      AbgabeFormular.svelte    Erfassen und Bearbeiten
      ModulKarte.svelte        Karte in der Modulübersicht
      ModulFormular.svelte     Erfassen und Bearbeiten
      Rueckfrage.svelte        Rückfrage vor dem Löschen als native <dialog> (AP 5, heisst nicht BestaetigenDialog; D37)
      AuswahlFeld.svelte       Auswahlfeld (<select>) mit Label und Fehler, gleich wie Feld (AP 5)
  routes/
    +error.svelte              Fehlerseite (404 bei fremder oder ungültiger ID, US-03)
    abmelden/+server.js        POST: Session löschen, Weiterleitung
    willkommen/                Landingpage, öffentlich (D65)
    (auth)/login, registrieren
    (app)/+layout.server.js    Login-Pflicht (redirect zu /login, D65: «/» zu /willkommen im Hook), Flash-Meldung lesen und löschen
    (app)/+page.svelte         Dashboard (bisheriges src/routes/+page.svelte wandert hierher)
    (app)/+layout.svelte       Sidebar + Inhalt
    (app)/…                    siehe Abschnitt 4
```

## 6 Datenmodell (MongoDB, DB aus `DB_NAME`, Standard `studydesk`)

| Collection | Felder | Hinweise |
|---|---|---|
| `users` | `_id`, `email` (eindeutig, klein geschrieben), `name`, `passwordHash`, `passwortVersion` (ab dem ersten Wechsel, D59), `createdAt` | Index unique auf `email` |
| `sessions` | `_id` (zufällige ID), `userId`, `expiresAt`, `passwortVersion`, `angemeldetBleiben` (D59) | TTL-Index auf `expiresAt` |
| `modules` | `_id`, `userId`, `name`, `kuerzel`, `semester`, `ects`, `dozierende`, `farbe`, `archived`, `createdAt` | `assessments[]` (Noten) erst mit der Noten-Erweiterung |
| `deadlines` | `_id`, `userId`, `moduleId`, `titel`, `typ` (abgabe/pruefung/praesentation/uebung/praesenz), `datum` (`'YYYY-MM-DD'`, `'YYYY-MM'` = nur Monat, leer = Termin offen, D48/D49), `zeit` (`'HH:MM'`, Standard `23:59`; leer bei Termin offen, nur Monat und Prüfung ohne Uhrzeit), `ort`, `bewertung` (leer/note/passfail), `gewichtung` (0–100 oder leer), `note` (1.0–6.0 oder leer), `bestanden` (leer/ja/nein), `hinweis` (aus dem PDF, D51), `prioritaet` (tief/mittel/hoch), `status` (offen/in-arbeit/erledigt; Ereignisse ohne in-arbeit, D52), `notiz`, `createdAt`, `updatedAt` | `aenderungen[]`, `bestaetigt` erst als Could |
| `lernzeiten` (10s, D64) | `_id`, `userId`, `moduleId`, `datum` (`'YYYY-MM-DD'`), `minuten`, `notiz`, `art` (manuell/timer), `createdAt` · am User: `wochenzielStunden`, `timer` |

**Technische Regeln aus der Plan-Prüfung (29.11.):**
- Kein `await client.connect()` auf oberster Ebene in `db.js`: Der Treiber verbindet beim ersten Zugriff selbst. So bricht der Build nicht ab, und ein Atlas-Ausfall legt nicht die ganze App lahm. Indizes einmal beim ersten Zugriff anlegen.
- Ungültige IDs: `ObjectId.isValid()` prüfen, sonst `null` zurückgeben (404 statt 500).
- Sessions: Der TTL-Index löscht nur etwa jede Minute; `hooks.server.js` prüft `expiresAt` deshalb selbst. `cookies.set` immer mit `path: '/'`.
- Passwort: `scrypt` in der asynchronen Variante, zufälliges Salt pro User, Vergleich mit `timingSafeEqual`.
- Netlify: `adapter-netlify` mit `edge: false` (Edge Functions können den Mongo-Treiber nicht nutzen). Atlas: IP-Allowlist `0.0.0.0/0`, starkes DB-Passwort. Der Gratis-Cluster M0 pausiert nach längerer Inaktivität – vor dem Usability-Test die App einmal aufrufen.

**Regeln (US-03):** Jede Funktion in `db.js` bekommt die `userId` und filtert danach. Fremde oder ungültige IDs ergeben `null` → Seite antwortet mit 404. `ObjectId` wird in `db.js` in Strings umgewandelt, damit die Daten an die Seite gegeben werden können.

## 7 Arbeitspakete (Reihenfolge)

**Stand:** AP 0+1 erledigt und gemergt (PR #53, 29.11.) · AP 2 erledigt und gemergt (PR #54, 29.11.) · AP 3 erledigt und gemergt (PR #56, 01.12.) · AP 4 erledigt und gemergt (PR #58, 01.12.) · AP 5 erledigt und gemergt (PR #59, 01.12.) · AP 6–9 erledigt und gemergt (PR #62–#65, 01.12., autonomer Lauf D38, Merge-Lauf von Matteo freigegeben) · Demo-Konto angelegt (Matteo, 01.12.) · Nachbereitung 09b erledigt (16.12., Doku, Verständnisfragen, #38) · als Nächstes: AP 10

Pro Paket: Issue → Branch `feat/<name>` → Plan-Modus → Umsetzung → selbst testen → `/doku-check` → Commit → PR → Merge → Netlify prüfen.

| AP | Inhalt | Issue | Akzeptanz (Kurzform) | Doku / Screenshot | Status |
|---|---|---|---|---|---|
| 0 | Grundlage: `app.css` mit Tokens, Bootstrap-Reste aus dem Layout entfernen, `AGENTS.md` | #50 | App startet, Schrift und Farben stimmen | – | erledigt (29.11., PR #53) |
| 1 | Datenmodell und CRUD in `db.js` für `modules` und `deadlines`; `validierung.js`, `datum.js`; Vitest einrichten | #36, #46 | Funktionen mit `userId`; Tests grün | Codestellen in README 3.4.2 | erledigt (29.11., PR #53) |
| 2 | Layout und Sidebar als Komponente, Icons, aktiver Punkt aus der Route | #37 | Mockup-Befunde 2, 2a, 2b erledigt | Screenshot Sidebar | erledigt (29.11., PR #54); Sidebar mit Dashboard, Abgaben, Module (Einstellungen erst mit eigener Seite, D33) |
| 3 | Registrieren, Anmelden, Abmelden, Login-Pflicht, Daten pro User | #16, #17, #18 | AK der Stories; `/security-check` vor dem Merge | Screenshots Login, Fehlermeldung; Ausgabe `/security-check` | erledigt (01.12., PR #56); zweiter `pr-reviewer`-Lauf 01.12. mit umgesetzten Befunden, Security-Korrekturen vom Reviewer bestätigt, Foto bleibt Platzhalter (D35, #57; am 29.12. ersetzt und Quelle des alten Fotos nachgetragen); Leer-Zustand M19 erst in AP 7 (#16 bleibt offen) |
| 4 | Toast-Komponente für Erfolg/Fehler mit Flash-Cookie (D30) | #48 | nach jeder Action sichtbar | Screenshot Toast | erledigt (01.12., PR #58); Registrieren, Login, Abmelden zeigen den Toast (Root-Layout, D36); Fehler-Variante nur mit gesetztem Cookie geprüft, echter Beleg mit AP 5 |
| 5 | Module: Liste, erfassen, bearbeiten, löschen (Abgaben werden mit gelöscht, Anzahl in der Rückfrage); Seed-Skript mit Testdaten für die Entwicklung | #19, #20, #38 | CRUD mit Feedback | Screenshots Module | erledigt (01.12., PR #59); #38 bleibt offen bis AP 9 (Testkonto, Beispiel-Abgaben); eigene Seiten, Rückfrage als `<dialog>`, Kürzel pro Semester, Seed `scripts/seed.js`, roter Toast im echten Fall; Toast auf dem Desktop unten rechts (D37) |
| 6 | **Hauptworkflow Abgaben:** Liste, erfassen, bearbeiten, löschen mit Rückfrage, Statuswechsel, «X von Y», Badge «Überfällig» | #22, #23, #24, #25 | End-to-End durchspielbar; Mockup-Befunde 4–7 erledigt | Screenshots Liste, Formular, Status | erledigt (01.12., PR #62); Liste mit Status-Button, Filter Status/Modul per GET, Formular als eigene Seite, Überfällig + Badge, Seed mit Abgaben (D39) |
| 7 | Dashboard mit Kennzahlen, nächsten 5 Abgaben, Modulen und Leer-Zustand (M19) | #26, #32 | Zahlen stimmen mit den Daten; Leer-Zustand nach Registrieren | Screenshots Dashboard gefüllt und leer | erledigt (01.12., PR #63); Kennzahlen im Code (`dashboard.js`), Leer-Zustand M19, Modulkarten mit Zählern auch auf `/module` (D40) |
| 8 | Modul-Space | #21 | Infos und Abgaben des Moduls | Screenshot | erledigt (01.12., PR #64); Mini-Kennzahlen, Abgaben mit Status-Button und Notiz, «+ Abgabe» mit Vorauswahl und Rücksprung, Badge-Link aus der Liste (D41) |
| 9 | Demo-Konto mit Beispieldaten (Seed erweitern), Deployment prüfen, CI-Workflow | #38, #49, #47 | Demo-Login funktioniert online; CI grün | Screenshot Actions | erledigt (01.12., PR #65, CI grün, auch auf `main`); CI mit Node 22 + 24, `seed.js --demo` (Passwort aus `DEMO_PASSWORT`), Live-Seite geprüft; `svelte-check` offen in #49 (D42); Demo-Konto von Matteo am 01.12. angelegt, Passwortweg im README (09b, 16.12.) |
| 10a | Erweiterung Kanban der Abgaben (M05, D17/D18) | #72 (#31 ist US-22, nicht Kanban) | Umschalter, drei Spalten, Status per Button, Modul-Filter | README 4.1.1, 5 Screenshots | erledigt (16.12., PR #73 gemergt); Ansicht in der Adresse, `StatusButton` gemeinsam, Erledigt ab der 6. Karte aufklappbar (D43) |
| 10b | Erweiterung Suche, Typ-Filter, Sortierung (US-13) und Status zurück | #29, #74 | Suche Titel + Notiz, Typ, drei Sortierungen, in Liste und Kanban | README 4.1.2 | erledigt (16.12., PR #76); **Teil A «Status zurück» (#74)** zuerst, eigener Commit: Zurück-Knopf im `StatusButton` (`richtung=zurueck`); Teil B: Suche in Titel + Notiz im Code, Typ-Filter, Sortierung Datum/Priorität/Modul, Typ + Sortierung ersetzen den Prio-Filter (D44) |
| 10c | Verbesserung aus dem Kurztest: Dashboard trennt kommende und überfällige Abgaben (P1, P2) | #77 | «Nächste Abgaben» nur kommende, Block «Überfällig», Wochenkarte mit Zeitraum und nächster Frist | README 3.4, 3.5, D45 | erledigt (21.12., PR #86 gemergt); Verbesserung des Mindestumfangs, keine Erweiterung nach Kap. 4 |
| 10e | Verbesserung aus dem Kurztest: Uhrzeit bei Prüfungen nicht mit 23:59 vorbelegen (P5) | #81 | Prüfung: Zeit leer und Pflicht, nie still 23:59; andere Typen weiterhin 23:59; Typwechsel im Formular | README 3.4, 3.5, D46 | erledigt (22.12., PR #89); Server prüft in `pruefeAbgabe`, Formular leert bzw. setzt die Zeit (`zeitNachTypwechsel`); dazu Grid-Fix für lange Modulnamen auf dem Handy; Verbesserung des Mindestumfangs, keine Erweiterung nach Kap. 4 |
| 10f | Erweiterung PDF-Import mit KI, Teil 1 Semesterprogramm (US-18 bis US-20, D47) | #41 | Upload, Vorschau, erst «Übernehmen» speichert; Limit 20 pro Konto und Semester | README 4.1.3, 8 Screenshots, Messung, Security-Check | erledigt (23.12., PR #94; Netlify-Preview und `pruefe-db.js` von Matteo getestet); Teil 2 Modulbeschreibung (US-17) danach |
| 10g | Erweiterung Teil A «Termin offen» (D48); Teil B «Modul aus PDFs» (US-17) folgt | #41 | Prüfung und Präsentation ohne Datum speicherbar, nie überfällig; neue Vorauswahl im Import | README 4.1.3, 5 Screenshots, Nachmessung | Teil A umgesetzt (23.12., PR #96 gemergt); Teil B nach 10h |
| 10h A | Flexible Termine (Uhrzeit freiwillig, nur Monat), Oberbegriff «Termine», Typ mit Icon, Ort, Gewichtung (D49) | #41 | Akzeptanzkriterien im Rezept 10h | README 4.1.3, Screenshots 10h | erledigt (23.12., PR #97 gemergt) |
| 10j A | Import-Oberfläche und einfache Felder (D51; ersetzt 10h B): Datum freiwillig, Bewertung, Hinweis, Ablagefläche, Ladebalken, kompakte Liste, «Vielleicht schon vorhanden» | #41 | Akzeptanzkriterien im Rezept 10j | README 4.1.3, 7 Screenshots, Messung | erledigt (23.12., PR #100, auf der Preview getestet) |
| 10j B | Status-Auswahl, Präsenzpflicht, «Vorbei», Ziehen im Kanban, Zahnrad (D52) | #41 | Akzeptanzkriterien im Rezept 10j | README 4.1.1, 4 Screenshots, Messung | erledigt (23.12., PR #101 gemergt) |
| 10j C | Termin-Details im Modul-Space: Hinweis und Ort sehen, Bewertung, Note und Notiz direkt ändern (D53) | #41 | Akzeptanzkriterien im Rezept 10j | README 4.1.3, 4 Screenshots | gemergt (23.12., PR #102, auf der Preview getestet) |
| 10g B | «Modul aus PDFs» (US-17, D54) | #41 | Rezept 10g Teil B | README 4.1.3, 4 Screenshots, Messung | gemergt (PR #104); auf der Preview getestet (24.12.), Dauer auf Netlify nicht notiert |
| 10l | Wöchentliche Übungen: gemeinsame Frist, Gruppe, Pass/Fail ohne Ergebnis (D55) | #108 | Rezept 10l | README 4.1.3, 7 Screenshots, Messung | umgesetzt, von Matteo auf der Preview getestet und gemergt (24.12., PR #111) |
| 10k | Seite «Noten»: Schnitt nach ECTS, Minuscredits, frühere Module nachtragen (D56) | #105 | Rezept 10k | README 4.1.4, 6 Screenshots | umgesetzt, von Matteo auf der Preview getestet und gemergt (24.12., PR #112) |
| 10i | Kalender als dritte Ansicht (D50) – **letzte neue Funktion** | US-26 | Rezept 10i | README 4.1.5; danach alle App-Screenshots in README 3.4 einmal gesammelt ersetzen (alte zeigen noch «Abgaben») | umgesetzt (24.12., D50), von Matteo auf der Preview getestet und gemergt (PR #114); README 3.4 gesammelt ersetzen offen |
| 10m | Feinschliff der Oberfläche: iPhone, Filter, Toast, Hinweis auf Erledigte, Datenschutz, Login-Foto und Farben (D57) – keine neue Funktion | #79, #80, #57 | Rezept 10m | README 3.4 und 3.5, 11 Screenshots | umgesetzt (29.12.), gemergt (PR #116); Test auf dem iPhone durch Matteo offen |
| 10n | Tempo und Technik: gleichzeitige Abfragen, Datenbank-Umzug, Doppelzählung, Treiber, Kontolöschung (D58) – keine neue Funktion | #78, #110, #95, #117 | Rezept 10n | README 3.4 und 3.5, Messdatei | umgesetzt (29.12.), gemergt (PR #115); auf Netlify Seiten 539–714 → 193–209 ms, Statuswechsel 1331 → 428 ms; `pruefe-db.js` mit neuem Treiber von Matteo OK |
| 10o | Einstellungen: Name, Passwort ändern, Konto löschen (D59), Ausnahme vom Funktionsstopp | #118, #117 | Rezept 10o | README 4.1.6 und 3.4, 6 Screenshots | gemergt (PR #119, 29.12.); Preview und `pruefe-db.js` gegen Atlas von Matteo OK |
| 10p | Kalender in der Sidebar, Beschriftungen, Notenpunkte, eigene Grenzen, Kalender-Abo (D60), letztes Paket vor dem Einfrieren | #121, #43 | Rezept 10p | README 3.4, 4.1.4, 4.1.7, 8 Screenshots | gemergt (PR #122, 29.12.) nach Matteos Preview-Test; `.ics`-Import in Apple Kalender und Abo auf der Live-App offen |
| 10q | Befunde der heuristischen Evaluation beheben (D61), nur Fixes | #106 | Rezept 10q | README 3.5 und 4.2.5, Bericht Kap. 5, 3 Bilder | umgesetzt (29.12.), Preview-Test durch Matteo offen |
| 10r | Punkte aus dem eigenen Durchgang (D63), Teil A bis F; US-07 weggelassen, US-08 über Semester-Gruppen erfüllt | #127, #43 | Rezept 10r | README 3.4, 4.1.7, 7 Bilder | umgesetzt (30.12.), Preview-Test durch Matteo offen |
| 10r G | Landingpage `/willkommen` (D65) | #130 | Rezept 10r, Teil G | README 3.4, 4.1.9, 2 Bilder | umgesetzt (30.12.), Preview-Test durch Matteo offen |
| 10t | Facelift: neuer Look, fünf klickbare Blöcke, «Verpasst», weniger Text (D66) – kein Redesign | #132 | Rezept 10t | README 3.3 und 3.4.1, 11 Bilder | umgesetzt (30.12.), Preview-Test durch Matteo offen |
| 10v | Import und Modulformular aufgeräumt, Präsenzwoche, Monatslimit (D67) | #134 | Rezept 10v | README 3.3 und 4.1.3 | umgesetzt (30.12.), Preview-Test und `pruefe-db.js` durch Matteo offen |
| 10w | Termine und Leistungsnachweise getrennt, Dashboard-Ersatz (D68) | #136 | Rezept 10w | README 3.3 und 4.1.2 | umgesetzt (30.12.), Preview-Test und `pruefe-db.js` durch Matteo offen |
| – | Notizen (US-14, #30), Archiv (US-07/08, #27, #28) | #30, #27, #28 | – | – | später/gestrichen: Notizen sind seit AP 6/8 in Formular, Liste und Modul-Space sichtbar; Archiv nicht geplant, weil Produkt-Erweiterungen höchstens 15 Punkte geben (D27) |
| 11 | Getestete Version: Git-Tag, separat deployt mit eigener DB `studydesk-test` (D30), Version sichtbar | #14 | Link + Tag in der Projektübersicht | Screenshot Startseite mit Version | offen |

Toast kommt vor den Modulen, damit jedes Formular von Anfang an Feedback hat (D30). Module kommen vor den Abgaben, weil jede Abgabe zu einem Modul gehört. Das Seed-Skript entsteht mit den Modulen, weil ab dann Testdaten zum Entwickeln nötig sind.

Reihenfolge ab 23.12.2026: **10h A → 10j (A und B parallel, dann C) → 10g Teil B → 10l und 10k (parallel, 10l zuerst gemergt) → 10i Kalender**, danach keine neuen Funktionen mehr (nur noch Verbesserungen, Tests, Doku, Video).

## 8 Qualität (für die 15 Punkte «technische Qualität»)

- **Validierung** auf dem Server in jeder Action (Pflichtfelder, Längen, gültiges Datum, ECTS > 0); Fehler stehen beim Feld, Eingaben bleiben erhalten.
- **Feedback:** Erfolg und Fehler nach jeder Aktion; Löschen nur mit Rückfrage.
- **Sicherheit:** Passwörter nur gehasht; Cookie `httpOnly`, `secure`, `sameSite=lax`; jede Abfrage mit `userId`; gleiche Fehlermeldung bei falscher E-Mail oder falschem Passwort; keine Secrets im Repo.
- **Tests (Vitest):** `validierung.js` und `datum.js`; laufen in der CI.
- **Lesbarkeit:** kurze Funktionen, sprechende Namen, Kommentare auf Deutsch – Matteo muss jede Datei erklären können.
- **Zugänglichkeit:** Labels an allen Feldern, Tastaturbedienung, Status nie nur über Farbe.

## 9 Zeitplan

| Woche | Ziel |
|---|---|
| W12 (30.11.–06.12.) | AP 0–5: Grundlage, Datenmodell, Sidebar, Login, Toast, Module |
| W13 (07.–13.12., Coaching) | AP 6–9: Abgaben, Dashboard, Modul-Space, Seed, CI → Mindestumfang fertig; Should beginnen |
| bis 13.12. | AP 11: getestete Version mit Tag deployt, Testskript vorbereitet (#12) |
| W14 (14.–20.12.) | Usability-Test (Präsenzpflicht) |
| danach bis 10.01. | Verbesserungen aus dem Test, 1–2 Erweiterungen (PDF-Import, Noten), Doku, Video |

## 10 Offene Punkte

- Datum der Zwischenabgabe auf Moodle prüfen.
- Coaching-Termin auf Moodle buchen.
- Modal statt eigener Seite für die Formulare: nach dem Mindestumfang entscheiden.
- Rate-Limit für den Login (Schutz gegen Durchprobieren von Passwörtern): Could, nach dem Mindestumfang (#55, Befund `/security-check`).

## 11 Erweiterungen (Fahrplan, Entscheid D27)

**Stand 23.12.2026:** Es folgen nur noch 10h A, 10h B, 10g Teil B und 10i (Kalender); danach keine neuen Funktionen. Nachtrag 24.12.: dazu 10l und 10k (Noten) vor 10i.

Gewählt am 29.11.2026. Reihenfolge nach Punkten pro Aufwand; jede Erweiterung wird nach dem Schema von README Kap. 4 dokumentiert (Beschreibung & Nutzen, Abgrenzung, Umsetzung, Nachweise, Bezug zur Evaluation). **Start erst, wenn der Mindestumfang (AP 0–9) stabil läuft.**

| Prio | Erweiterung | Bereich (max. Punkte) | Wann | Aufwand |
|---|---|---|---|---|
| 1 | Hooks in Claude Code (Prettier + Tests nach Änderungen, `.env` gesperrt) | KI-Workflow / Organisation | vor AP 1 | klein |
| 2 | Review-Subagent (prüft PR gegen Akzeptanzkriterien und CLAUDE.md) | KI-Workflow | ab AP 3 | klein |
| 3 | CI mit Lint, Tests, Build | Qualität (10) | AP 9 | klein |
| 4 | Heuristische Evaluation (Nielsen), Befunde als Issues | Methoden (10) | vor dem Test, W13 | klein |
| 5 | SUS-Fragebogen + Messung (Zeit, Erfolgsquote) im Test | Methoden (10) | W14 | klein |
| 6 | Kanban + Suche, Typ-Filter, Sortierung (Filter Status und Modul sind seit AP 6 im Mindestumfang, D39) – **Kanban erledigt (10a, 16.12., D43), Suche/Typ/Sortierung erledigt (10b, 16.12., D44)** | Produkt (15) | W13 | mittel |
| 7 | End-to-End-Test (Playwright) für den Hauptworkflow | Qualität (10) | nach AP 7 | mittel |
| 8 | Barrierefreiheit prüfen (Lighthouse/axe, Tastatur, Kontraste) | Qualität (10) | nach AP 7 | klein |
| 9 | Noten mit Wunschnote | Produkt (15) | nach dem Test | mittel |
| 10 | PDF-Import mit Vorschau (mit KI, D47) – **Semesterprogramm umgesetzt (10f Teil 1, 23.12., PR #94)**; Modulbeschreibung (US-17) offen | Produkt (15) | nach dem Test | gross |
| 11 | Vorher/Nachher-Messung nach den Verbesserungen (1–2 Personen) | Methoden (10) | Januar | klein |
| 12 | Mobile-Ansicht | Qualität (10) | bei Zeit | mittel |
| 13 | Kalender + .ics-Abo | Produkt (15) | bei Zeit | mittel |
| 14 | MCP-Anbindung (z. B. Playwright-MCP) | KI-Workflow | nach Kurswoche 12 | klein–mittel |

Produkt-Erweiterungen geben zusammen höchstens 15 Punkte. Zwei bis drei sauber umgesetzte und dokumentierte zählen mehr als vier halbfertige; Prio 12–14 sind darum ausdrücklich «bei Zeit».
