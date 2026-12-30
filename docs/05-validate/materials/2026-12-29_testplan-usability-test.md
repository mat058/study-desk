# Usability-Test – Testplan (zweite Runde)

> Stand 29.12.2026, Testtermin: **3. Januar 2027**. Issue #107.
> Nachgeführt nach den Fixes aus der [heuristischen Evaluation](../2026-12-29_heuristische-evaluation.md) (10q): neue Meldungen und «Ohne Datum».
> Stand 30.12. (10v, D67): «Neues Modul» nutzt die ganze Breite mit zwei Spalten; die Karte heisst «Mit KI aus PDF ausfüllen», Anzahl Importe und Wochentag-Auswahl sind entfallen (betrifft die Beobachtung bei A2).
>
> Stand 30.12. (10t, D66): neuer Look, Dashboard-Blöcke sind anklickbar, «Verpasst» statt «Vorbei», die Zählzeile unter den Titeln ist entfernt (betrifft die Begründung von A7).
> Stand 30.12. (10w, D68): Im Modul gibt es einen eigenen Block «Leistungsnachweise» mit Noten. Aufgabe A9 meint weiterhin die Modulnote auf «Noten»; das Dashboard zeigt ohne Termin in 14 Tagen die nächsten fünf.
>
> Entworfen mit Claude (Chat, Opus 5.6) nach den Folien SW14 und den Lehren aus dem [Kurztest vom 16.12.](../2026-12-16_kk_auswertung.md) (Kap. 9).
> Dazu gehören: [Aufgaben und Fragebogen für die Testperson](2026-12-29_testaufgaben-usability-test.pdf) · [Protokoll für den Testleiter](2026-12-29_protokollvorlage-usability-test.pdf)

## 1 Rahmen

| Angabe | Inhalt |
|---|---|
| Art | moderiert, lautes Denken, vor Ort oder per Teams mit geteiltem Bildschirm; qualitativ (Beobachtungen) und quantitativ (Zeit, Erfolg, SUS) |
| Dauer | 30–35 Minuten pro Person |
| Testpersonen | Ziel 4–5 Studierende, die StudyDesk nicht kennen, möglichst auch ausserhalb der Wirtschaftsinformatik, ein Erstsemester (Persona Leonie) und jemand mit Nebenjob (Persona Julian) |
| Kürzel | TP3 bis TP7 (TP1 und TP2 waren im Kurztest). Namen kommen nie ins Repository |
| Getestete Version | Git-Tag und eigene URL, nach dem Einfrieren hier eintragen (#14): `_____` |
| Datenbank | eigene Test-Datenbank über `DB_NAME`, getrennt von der Live-App |
| Geräte | Laptop im privaten Fenster, für A10 ein Handy |

## 2 Fragestellungen und Ziele

| Nr. | Fragestellung | Aufgaben | Ziel |
|---|---|---|---|
| F1 | Kommen neue Personen ohne Hilfe vom leeren Start zu einem fertig erfassten Fach? | A1, A2 | Z1: A2 in höchstens 4 Minuten (mit Wartezeit), die drei Termine mit Datum stimmen |
| F2 | Lässt sich ein Termin schnell erfassen, ändern und löschen? | A3, A4 | Z2: A3 in höchstens 60 Sekunden |
| F3 | Beantwortet das Dashboard «Was ist jetzt dran?» ohne weiteres Klicken (Proof of Value)? | A5 | Z3: richtige Antwort in höchstens 15 Sekunden |
| F4 | Ist klar, wie man den Stand ändert, und dass er gespeichert ist? | A6, A10 | Z4: ohne Hilfe gelöst, und die Person merkt, dass gespeichert wurde |
| F5 | Finden sich Einzelheiten, freie Tage und der Notenstand? | A7, A8, A9 | Z5: ohne Hilfe gelöst |
| F6 | Wie gut ist die Bedienbarkeit insgesamt? | alle, SUS | Z6: mindestens 80 % aller Aufgaben ohne Hilfe; Z7: SUS-Mittelwert mindestens 75 |

**Wann ist ein Ziel erreicht?** Z1 bis Z5: Höchstens **eine** Person verfehlt es. Bei weniger als vier Personen werden die Werte nur beschrieben, nicht als erreicht oder verfehlt gewertet.

**Herkunft der Zielwerte:** Z2 und Z3 stammen aus den Lehren des Kurztests. Z7 liegt bewusst über 68, dem Durchschnittswert laut [MeasuringU](https://measuringu.com/interpret-sus-score/). Z1 und Z6 sind eigene Festlegungen. Die Annahme «Termin erfassen in unter 30 Sekunden» (README Kap. 2) wird bei A3 mit einer Zwischenzeit geprüft: ab dem offenen Formular bis zum Speichern.

**Vergleich mit dem Kurztest:** A1, A3, A5 und A6 entsprechen den damaligen Aufgaben A1, A3, A5 und A4. A5 prüft P1/P2 (Dashboard), A6 prüft P3/P4 (Status), A7 prüft P6 (ausgeblendete Erledigte; seit 10p zählt die Kopfzeile nach Status, ohne Hinweis-Link), die Kurzfragen P7 (Tempo).

## 3 Vorbereitung

**Einmal, vor der ersten Person**
- [ ] Version eingefroren, Tag und URL oben eingetragen, URL im privaten Fenster geöffnet und einmal durchgeklickt
- [ ] PDF-Import auf der Test-URL ausprobiert, Dauer notiert: `____ s`
- [ ] Keine Netlify-Leiste sichtbar (Störung T3 im Kurztest)
- [ ] Die zwei PDFs für A2 liegen gut sichtbar auf dem Desktop: `2026-12-23_modulbeschreibung-fiktiv-fs27.pdf` und `2026-12-23_semesterprogramm-fiktiv-fs27-10h.pdf`
- [ ] Aufgaben und Protokoll pro Person ausgedruckt (bei Teams: PDF im Chat senden)
- [ ] **Probelauf** mit jemandem, der danach nicht als Testperson zählt, oder allein mit Stoppuhr. Dauert er über 35 Minuten: A8 weglassen

**Pro Person, am Testtag**
- [ ] Vorbereitetes Konto `tpN-b@example.com` registrieren (Name «Test N»)
- [ ] Demo-Daten **am Testtag** einfüllen, weil sie relativ zu heute gerechnet sind (Lehre T2). Im Projektordner:
  `DB_NAME=<Test-Datenbank> node --env-file=.env scripts/seed.js tpN-b@example.com --reset`
  Das Skript nennt zuerst die Datenbank. Steht dort `studydesk`, war es die falsche.
- [ ] **Fenster 1** (privat): Startseite, abgemeldet, für Teil 1
- [ ] **Fenster 2** (anderes Browser-Profil, sonst gilt dieselbe Anmeldung): als `tpN-b` angemeldet, Dashboard, für Teil 2
- [ ] Handy: als `tpN-b` angemeldet, Dashboard, für A10
- [ ] Stoppuhr bereit, Benachrichtigungen aus, Autofill aus (Lehre T1)
- [ ] Aufnahme (nur mit Einverständnis) als Teams-Besprechung mit geteiltem Bildschirm, Kameras aus, Aufzeichnung und Transkription an, gesprochene Sprache Deutsch. Vorher eine Minute testen: Ton, Bild und Transkript da? Keine privaten Fenster oder Tabs offen
- [ ] Ersatz, falls Teams keine Aufzeichnung erlaubt: `Cmd+Shift+5` → «Gesamten Bildschirm aufnehmen» → Optionen → Mikrofon wählen
- [ ] Für A10 die Bildschirmaufnahme des Handys mit Mikrofon starten

## 4 Ablauf

| Schritt | Dauer |
|---|---|
| Einführung und Einverständnis | 2 min |
| Kurzinterview vorher | 2–3 min |
| Teil 1: A1–A4, eigenes leeres Konto | ca. 9 min |
| Teil 2: A5–A10, vorbereitetes Konto | ca. 9 min |
| SUS-Fragebogen, **vor** dem Gespräch | 2 min |
| Abschlussinterview | 5 min |

### Einführung (vorlesen)
> Danke, dass du dir Zeit nimmst. Ich teste die App, nicht dich, du kannst nichts falsch machen. Du bekommst zehn kurze Aufgaben. Lies jede zuerst laut vor und sag mir dann «los». Denk beim Arbeiten bitte laut: Was suchst du, was erwartest du, was überrascht dich? Ich helfe nur, wenn du gar nicht weiterkommst, und beantworte Fragen am Schluss.
>
> Ich stoppe die Zeit und schreibe mit. In der Dokumentation stehst du nur als «TP3», ohne Namen. Du kannst jederzeit abbrechen. Ist das in Ordnung? Und darf ich Bildschirm und Ton aufnehmen? Dein Gesicht ist nicht drauf. Ich werte die Aufnahme mit der KI Claude von Anthropic aus. Sie wird nicht veröffentlicht, und ich lösche meine Kopien nach der Abgabe. Wenn du das nicht möchtest, schreibe ich nur mit.

### Kurzinterview vorher
1. Was studierst du, und in welchem Semester? Arbeitest du daneben?
2. Womit behältst du heute Termine und Abgaben im Blick?
3. Ist dir schon einmal eine Abgabe entgangen? Wie kam es dazu?

### Regeln für den Testleiter
- Zeit läuft von «los» bis zur Speichermeldung oder zur ausgesprochenen Antwort.
- Lautes Denken bremst. Bei **A3 und A5** darum erst nach der Aufgabe erzählen lassen, damit die Zeiten vergleichbar sind.
- Nicht zeigen, nicht nicken, keine Begriffe der App verwenden. Bei Fragen zurückfragen: «Was würdest du erwarten?»
- Hilfe erst, wenn die Person eine Minute feststeckt oder aufgeben will. Dann zählt die Aufgabe als «mit Hilfe».
- Schlägt der PDF-Import technisch fehl: notieren, das Fach von Hand erfassen lassen (Digitale Produkte entwickeln, DPE, FS27, 6 ECTS) und weitermachen.

## 5 Aufgaben mit erwartetem Ergebnis

Den Wortlaut für die Testperson enthält das Aufgabenblatt. Diese Spalte sieht sie nicht.

| Nr. | Thema | Erfolg, wenn … | Darauf achten |
|---|---|---|---|
| A1 | Zugang anlegen | Dashboard des neuen Kontos ist offen | Die Startseite ist seit 10t (D66) die Landingpage: Wird «Konto erstellen» sofort gefunden? Was wird danach erwartet? |
| A2 | Fach aus Unterlagen übernehmen | Fach ist gespeichert und enthält mindestens: Projektskizze 19.03.2027, Zwischenprüfung 15.04.2027, Projektbericht 30.05.2027 | Wird die Karte «Mit KI aus PDF ausfüllen» gefunden, stören die zwei Felder? Prüft die Person die Terminliste rechts oder übernimmt sie blind? Wird die Liste am unteren Rand oder rechts übersehen? Wartezeit separat notieren. Das Fach liegt im FS27: Wird es danach gefunden, obwohl das Dashboard HS26 zeigt? |
| A3 | Termin erfassen | «Fallstudie» am 24.03.2027 beim richtigen Fach gespeichert | Zwischenzeit ab offenem Formular. Welche Felder irritieren? Vertippt sich jemand beim Jahr: Wird «Das Datum liegt in der Vergangenheit» in der Meldung bemerkt? |
| A4 | Verschieben, dann entfernen | Termin steht auf dem 07.04.2027, danach ist er gelöscht | Wird das Zahnrad verstanden? Ist die Rückfrage klar? Nach dem Speichern bleibt die Ansicht mit ihren Filtern. |
| A5 | Was ist dran? | nennt «Übung 10 – Use Cases» (heute fällig) und «Übung 4» als überfällig | Wohin geht der erste Blick? Werden die zwei Blöcke unterschieden? |
| A6 | Stand ändern und korrigieren | Essay ist «In Arbeit», danach wieder «Offen» | Wird die Meldung gesehen? Liste, Kanban oder Modul? |
| A7 | Einzelheit finden | sagt: ein Use-Case-Diagramm und zwei ausformulierte Use Cases | Suche, Liste oder Modul? Klick auf den Titel oder das Zahnrad? Offener Befund H9: In der Liste öffnet der Titel das Formular, im Modul klappt er Details auf. Verwirrt das? |
| A8 | Freies Wochenende | nennt ein Wochenende im Januar ohne Termin am Samstag und Sonntag | Wird der Kalender gefunden, oder rechnet die Person aus der Liste? Seit 10p führt nur noch der Sidebar-Eintrag «Kalender» dorthin (kein Umschalter): Wird er gefunden? |
| A9 | Note eintragen, Stand nennen | Englisch hat eine 5; Durchschnitt **4.66** (vorher 4.65), Minuscredits **3** | Findet sie die Seite «Noten»? Versteht sie «Minuscredits», auch ausserhalb der ZHAW SML? Neu seit 10p: Werden die Notenpunkte bemerkt und verstanden? Neu seit 10w: Trägt sie die Note am Leistungsnachweis statt unter «Noten» ein, und merkt sie den Unterschied (Knopf «Als Modulnote übernehmen»)? |
| A10 | Unterwegs am Handy | «Serie 7» ist erledigt | Trefferfläche, Zoomen, Menü, Rückmeldung |

**Lösung zu A8** (hängt vom Tag des Einfüllens ab): am 2. Januar eingefüllt sind 9./10., 16./17., 23./24. und 30./31. frei; am 3. Januar eingefüllt sind es 16./17. und 30./31. Bei einem anderen Tag vorher im Kalender nachsehen.

### Kurzfragen
Nach **jeder** Aufgabe: «Wie einfach war das, von 1 (sehr schwierig) bis 7 (sehr einfach)?» und bei 5 oder weniger: «Was hat gestört?»

Zusätzlich: nach A2 «Wie sicher bist du, dass alle Termine stimmen?» · nach A5 «Wo hast du zuerst hingeschaut?» · nach A6 «Woran hast du gemerkt, dass es gespeichert ist?»

**Beobachten (10p, D60):** Verwechselt jemand den Filter «Offen», der auch Termine «In Arbeit» zeigt (A5, A6)?

### Abschlussinterview
1. Was ist dir besonders positiv aufgefallen? Was besonders negativ?
2. Wie hast du das Tempo der App erlebt?
3. Du lädst deine PDFs hoch, und eine KI liest sie. Wie geht es dir damit?
4. Würdest du StudyDesk im nächsten Semester benutzen? Was müsste dafür noch anders sein?
5. Was macht dein heutiges Werkzeug besser, was schlechter?
6. Waren die Aufgaben realistisch? Was hat gefehlt?

## 6 Auswertung

- **Grundlage:** Bildschirmaufnahme mit Ton, Abschrift des Tons, Protokoll und Fragebogen. Claude wertet aus, der Testleiter prüft jeden Befund an der Aufnahme. Ohne Aufnahme gelten Protokoll und Stoppuhr.
- **Aufnahmen und Abschriften** liegen nur lokal in `testdaten/` (per `.gitignore` ausgeschlossen). Ins Repository kommen nur anonyme Protokolle und einzelne Zitate ohne Hinweis auf die Person.
- **Erfolg** pro Aufgabe: ohne Hilfe / mit Hilfe / nicht gelöst. Quote = ohne Hilfe ÷ alle durchgeführten Aufgaben.
- **Zeit:** Median und Spannweite pro Aufgabe, dazu jeder Einzelwert.
- **SUS** pro Person: ungerade Fragen Wert − 1, gerade Fragen 5 − Wert, alles addieren, mal 2,5 (0–100, kein Prozentwert). Danach Mittelwert und Spannweite.
- **Probleme:** Issue Map wie im Kurztest, Schweregrad 0–4, mit Ort, Ursache, Empfehlung, Aufgabe und Testperson. Issues mit Label `usability`.
- **Störungen durch den Testaufbau** getrennt von Problemen der App.
- Danach die wichtigsten Punkte beheben und mit 1–2 Personen nachtesten (Vorher/Nachher, README 3.5).

**Grenzen, die im Bericht stehen müssen:** Bei 4–5 Personen sind Zeiten und SUS nur eine Orientierung, keine Statistik. Teil 2 läuft mit Beispieldaten statt eigenen. Der Entwickler moderiert selbst, das kann Antworten freundlicher machen.

## 7 Quellen

- Ablauf, Aufgabenregeln, Schweregrad, Issue Map: ZHAW Prototyping SW14 (Vorlesung und Übung «Usability Evaluation»), Moodle.
- SUS: Brooke, J. (1996), «SUS: A quick and dirty usability scale». Deutsche Fassung von Rummel et al. (SAP, 2013), dort als [gemeinfrei bezeichnet](https://community.sap.com/t5/additional-blog-posts-by-sap/system-usability-scale-jetzt-auch-auf-deutsch/ba-p/13487686); Wahl der Übersetzung nach [Brix et al. (2023)](https://ebooks.iospress.nl/pdf/doi/10.3233/SHTI230699). «Das System» ist durch «StudyDesk» ersetzt.
- Durchschnitt 68: [MeasuringU, «5 Ways to Interpret a SUS Score»](https://measuringu.com/interpret-sus-score/), abgerufen am 29.12.2026.
- Die beiden Test-PDFs sind frei erfunden (siehe `docs/sources.md`).
