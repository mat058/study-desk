# Heuristische Evaluation (29.12.2026, #106)

**Kurz:** 16 Befunde, davon 2 schwere (Schwere 3), 6 kleine (2) und 8 kosmetische (1). Keine Katastrophe (4). Die zwei schweren: Ein Doppelklick auf «Speichern» legt einen Termin doppelt an, und die Suche findet erledigte Termine nicht, ohne es zu sagen. Was davon umgesetzt ist, steht in Kap. 5.

## 1 Vorgehen

- **Methode:** heuristische Evaluation nach den [10 Usability-Heuristiken von Nielsen](https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/), vor dem Usability-Test, damit die Testpersonen ihre Zeit nicht mit Fehlern verbringen, die man auch selbst findet.
- **Wer:** Claude (Opus 5.6) im Auftrag von Matteo. Die KI schlägt vor, was umgesetzt wird, Matteo bestätigt (Kap. 5).
- **Stand:** `main` @ `3195bcc` (nach PR #122), geprüft auf der Deploy-Preview von PR #122 mit demselben App-Code (`28650ff`).
- **Konto:** eigenes Testkonto mit den Beispieldaten aus `scripts/seed.js`. Die Test-Einträge sind wieder gelöscht.
- **Geprüft:** Dashboard, Termine (Liste, Kanban), Kalender, Module, Modul-Space mit Details, Noten, Nachtragen, Einstellungen, Formulare für Termin und Modul, Fehlerseite. Desktop im Browser (1920 px), Handy als 390-px-Ansicht ohne JavaScript. Dazu Eingaben mit Absicht falsch: leer, nur Uhrzeit, Datum in der Vergangenheit, halber Monat, Note 7, sehr langer Titel, HTML im Titel, Doppelklick. Wo die Ursache unklar war, wurde der Code gelesen.
- **Schweregrade** ([Skala 0–4 von Nielsen](https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/)): 1 kosmetisch · 2 klein · 3 gross · 4 Katastrophe.

## 2 Befunde

| ID | Ort | Problem | Heuristik | Schwere | Empfehlung |
|---|---|---|---|---|---|
| **H1** | Neuer Termin | Doppelklick auf «Speichern» legt den Termin zweimal an ([Bild](2026-12-29_heuristik_01-doppelt-gespeichert.jpg)). Beim Modul und beim Import ist das schon verhindert; im Code fehlt der Schutz auch bei «Frühere Semester nachtragen», Registrieren und Login (dort nicht ausprobiert) | 5 Fehler vermeiden | **3** | Knopf nach dem ersten Klick sperren, an einer Stelle für alle Formulare |
| **H2** | Termine, Suche | Die Suche beachtet den Status-Filter «Offen». Ein erledigter Termin wird nicht gefunden, es heisst nur «Keine Einträge für diesen Filter» ([Bild](2026-12-29_heuristik_02-suche-ohne-treffer.jpg)). Der Link daneben löscht auch den Suchtext | 1 Sichtbarer Zustand, 9 Fehler erkennen und beheben | **3** | Nur bei leerem Ergebnis: «1 erledigter Treffer – anzeigen», der Suchtext bleibt |
| **H3** | Liste, Kanban → Termin bearbeiten | Nach «Speichern», «Abbrechen» und «Löschen» sind Filter und Ansicht weg, man landet immer in der ungefilterten Liste. Im Kalender ist es richtig gelöst | 3 Kontrolle und Freiheit | **2** | Filter wie im Kalender im Link mitgeben (der Server kann es schon) |
| **H4** | «+ Termin» im Kalender und Kanban | Nach dem Speichern landet man in der Liste statt im Kalender oder Kanban | 3 Kontrolle und Freiheit | **2** | Rückweg wie bei H3 |
| **H5** | Neuer Termin | Uhrzeit ohne Datum: Die Uhrzeit verfällt still, der Termin wird ohne Datum gespeichert. Auch ein vergessenes Datum fällt nicht auf | 5 Fehler vermeiden, 1 Sichtbarer Zustand | **2** | Uhrzeit ohne Datum als Fehler melden; Toast «… gespeichert, noch ohne Datum» |
| **H6** | Neuer Termin | Ein Datum in der Vergangenheit wird ohne Hinweis angenommen. Im Januar tippt man leicht noch das alte Jahr, der Termin ist dann «seit 358 Tagen» überfällig | 5 Fehler vermeiden | **2** | Erlauben, aber im Toast sagen: «Das Datum liegt in der Vergangenheit» |
| **H7** | Liste, Kanban, Kalender | «Termin offen» (kein Datum) steht neben dem Status «Offen»: dasselbe Wort für zwei Dinge ([Bild](2026-12-29_heuristik_04-termin-offen.jpg)) | 4 Konsistenz | **2** | «Ohne Datum» statt «Termin offen» |
| **H8** | Noten | «Notenpunkte Hauptstudium: 52.5 von mind. 48» wird nirgends erklärt | 2 Sprache der Nutzenden, 10 Hilfe | **2** | In der Unterzeile: «Notenpunkte = Note × ECTS» |
| H9 | Liste und Modul-Space | Ein Klick auf den Titel öffnet in der Liste das Formular, im Modul klappt er Details auf | 4 Konsistenz | 1 | Im Usability-Test beobachten (A7), noch nichts ändern |
| H10 | Modulkarte | Bei überfälligen Terminen steht nur «1 überfällig», die Zahl der offenen fehlt | 1 Sichtbarer Zustand | 1 | «1 überfällig · 3 offen» |
| H11 | Handy: Termine, Dashboard, Modulkarten | Ein sehr langes Wort im Titel oder Modulnamen macht die Seite breiter als den Bildschirm (nachgestellt mit 58 Zeichen: 459, 607 und 541 statt 371 px); Kanban und Modul-Space brechen es um ([Übersicht Handy](2026-12-29_heuristik_03-handy-390px.jpg)) | 8 Ästhetik | 1 | Lange Wörter überall umbrechen |
| H12 | ganze App, Desktop | Der Inhalt springt seitlich um ca. 15 px, je nachdem ob eine Seite scrollt | 8 Ästhetik | 1 | `scrollbar-gutter: stable` |
| H13 | Module, Kopfzeile | «+ Modul» sitzt tiefer als die Knöpfe auf den anderen Seiten, weil daneben ein Feld mit Beschriftung steht | 4 Konsistenz | 1 | Knopf oben ausrichten |
| H14 | Kalender | Das Zeichen «◐» für «In Arbeit» wird nicht erklärt | 6 Erkennen statt erinnern | 1 | Im `title` des Eintrags den Status nennen |
| H15 | Dashboard | «Alle 5 überfälligen ansehen» führt in die Liste aller offenen Termine; die überfälligen stehen dort nur zuoberst | 4 Konsistenz | 1 | Text «Alle offenen Termine» oder so lassen |
| H16 | alle Formulare | Wer ein halb ausgefülltes Formular verlässt, verliert die Eingaben ohne Rückfrage | 3 Kontrolle und Freiheit | 1 | Bewusst lassen: Die Formulare sind kurz |

## 3 Was gut ist

- **Rückmeldung (1):** Nach dem Speichern erscheint eine Meldung mit dem Titel, der aktive Bereich ist in der Sidebar markiert.
- **Fehlermeldungen (9):** direkt beim Feld, in ganzen Sätzen, die Eingabe bleibt stehen («Bitte eine Note von 1.0 bis 6.0 eingeben.»).
- **Löschen (5):** Rückfrage mit dem Namen des Termins, der Fokus steht auf «Abbrechen».
- **Fehlerseite:** verständlich, mit Weg zurück, die Sidebar bleibt.
- **Handy:** Mit normalen Titeln kein seitliches Scrollen auf 12 geprüften Seiten.
- **Logik:** Zählungen in Dashboard, Liste, Kanban und Kalender passten zusammen; HTML im Titel wird als Text gezeigt; ein halber Monat, ein zu langer Titel und ein unbekannter Typ wurden nicht gespeichert.
- **Kalender-Abo (#43):** Ein Termin um 14:00 am 15.03. und am 15.04.2027 steht in der Datei als 13:00 und 12:00 UTC. Das stimmt vor und nach der Umstellung auf Sommerzeit.

## 4 Grenzen

- **Nur ein Prüfer, und zwar eine KI.** Nielsen empfiehlt [drei bis fünf Personen](https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/), weil jede einzelne Probleme übersieht. Die Schweregrade sind darum eine Einschätzung.
- Eine KI erkennt Regelverstösse, aber nicht, ob echte Studierende stolpern. Das zeigt erst der Usability-Test (#107).
- Handy nur in der Breite nachgestellt, nicht auf einem Gerät. Login, Registrieren und PDF-Import wurden hier nicht erneut durchgespielt.
- Nicht geprüft: Screenreader, andere Browser als Chrome.

## 5 Entscheid und Umsetzung

Die Auswahl war ein Vorschlag der KI (Claude im Chat, Rezept [10q](../prompts/10q_heuristik-fixes.md)), Matteo hat sie mit der Freigabe des Plans bestätigt: Behoben wird, was im Usability-Test am 3.1. Zeit kosten oder Daten verfälschen könnte, und was sich ohne neue Funktion lösen lässt. Commits: A = `896b617` (Fehler), B = `e62f993` (Rückweg), C = `16dad24` (Texte und Aussehen).

| ID | Entscheid | Umsetzung | Commit |
|---|---|---|---|
| H1 | beheben | Eine Sperre für alle POST-Formulare ([`doppelklick.js`](../../src/lib/doppelklick.js)); frei bei angehaltenem Senden und nach «Zurück» | A |
| H2 | beheben | Im leeren Zustand «N erledigte Treffer – anzeigen»; Suche, Modul und Typ bleiben | A |
| H3 | beheben | Filter und Ansicht gehen mit «Bearbeiten» mit | B |
| H4 | beheben | «+ Termin» führt in dieselbe Ansicht zurück (`von=termine`) | B |
| H5 | beheben | Uhrzeit ohne Datum ist ein Fehler; Toast «… noch ohne Datum» | A |
| H6 | beheben | Toast «Das Datum liegt in der Vergangenheit», gespeichert wird trotzdem | A |
| H7 | beheben | «Ohne Datum» statt «Termin offen» | C |
| H8 | beheben | Unterzeile «Notenpunkte = Note × ECTS» | C |
| H9 | im Test beobachten (A7) | – | – |
| H10 | beheben | «1 überfällig · 3 offen», ohne Doppelzählung | C |
| H11 | beheben | Lange Wörter brechen um | C |
| H12 | beheben | `scrollbar-gutter: stable` in der App | C |
| H13 | beheben | Semester-Beschriftung neben dem Feld | C |
| H14 | beheben | Status im Tooltip des Kalender-Eintrags | C |
| H15 | so lassen | Überfällige stehen in der Liste zuoberst | – |
| H16 | bewusst lassen | Die Formulare sind kurz | – |

### Vorher / Nachher

| | Vorher | Nachher |
|---|---|---|
| H1 | ![Doppelt gespeichert](2026-12-29_heuristik_01-doppelt-gespeichert.jpg) | ![Knopf gesperrt nach dem ersten Klick](2026-12-29_10q_01-knopf-gesperrt.jpg) |
| H2 | ![Suche ohne Treffer](2026-12-29_heuristik_02-suche-ohne-treffer.jpg) | ![Hinweis auf den erledigten Treffer](2026-12-29_10q_02-suche-mit-hinweis.jpg) |
| H7 | ![«Termin offen» neben «Offen»](2026-12-29_heuristik_04-termin-offen.jpg) | ![«Ohne Datum»](2026-12-29_10q_03-ohne-datum.jpg) |

### Geprüft (29.12.2026, lokal, Headless-Chrome, Testkonto)

- **Doppelklick:** drei Klicks per Skript im Abstand von 150 ms, mit 0 und 2000 ms künstlicher Verzögerung. Ohne Sperre verlassen **3** Anfragen den Browser, mit Sperre **1**. Die doppelten Einträge selbst liessen sich lokal nicht nachstellen (ohne Sperre entstand auch nur einer). Nachgestellt wurde es auf der Deploy-Preview (nächster Abschnitt).
- **Rückwege:** Liste, Kanban, Kalender (März) und Modul-Space, je mit und ohne JavaScript: Abbrechen, Speichern, Fehler im Formular; Löschen mit JavaScript.
- **Darstellung:** 390 und 1440 px mit einem Wort aus 59 Zeichen und einem langen Modulnamen, kein seitliches Scrollen. Speichern mit der Enter-Taste.

### Gegenprüfung auf der Deploy-Preview (29.12.2026, 17:15)

Claude im Chat, Preview von PR #125, Chrome, Konto `ap10q-preview@example.com`.

- **Doppelklick** (zweiter Klick nach 120 ms): mit Sperre **1** Eintrag, auch bei drei Klicks. Gegenprobe mit ausgeschalteter Sperre: **2** Einträge.
- **Ebenfalls in Ordnung:** Suche mit «1 erledigter Treffer», Uhrzeit ohne Datum und erneutes Absenden, Meldung bei altem Datum, Rückweg in die Liste und in den Kalender-Monat.

### Nachtrag aus dem Review (`pr-reviewer`, 29.12.)

- Nach H4 konnte ein neuer Termin in der gefilterten Ansicht fehlen: Der Toast ergänzt jetzt «Der Filter blendet ihn aus.». Ein anderer Kalender-Monat ist damit nicht abgedeckt.
- Der Knopf «+ Termin» im Leer-Zustand behält nun auch die Ansicht.
- **Bekannte Grenze:** Bricht man das Laden nach dem Absenden ab (Escape oder Stopp), bleibt das Formular bis zum Neuladen gesperrt.
