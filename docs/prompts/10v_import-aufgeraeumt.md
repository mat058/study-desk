# 10v – Import und Modulformular aufgeräumt

**Datum:** 2026-12-30 · **Phase:** Validate (letzte Änderung vor dem Einfrieren) · **Story:** US-17 bis US-20 · **Entscheid:** D67

## Ziel
Die Seite «Neues Modul» nutzt die ganze Breite und ist nach dem Lesen der PDFs auf einen Blick prüfbar. Weniger Text, weniger Linien, keine unnötigen Fragen.

## Anlass
Matteos Durchgang auf der Preview von #133 (30.12., 18:07). Entwurf: [`2026-12-30_import_entwurf.png`](../03-decide/mockup-import/2026-12-30_import_entwurf.png) (Chat, erfundene Daten). Er gibt Aufbau und Reihenfolge vor, Farben und Abstände kommen aus den Tokens.
Stand davor: [`2026-12-30_import_vorher.png`](../03-decide/mockup-import/2026-12-30_import_vorher.png) (Matteos Screenshot).

## Auftrag
Branch `feat/import-aufgeraeumt` von `origin/main`, **erst nach dem Merge von PR #133**. Issue anlegen.

**A Aufbau (`ModulFormular.svelte`, `ModulPdfKasten.svelte`, `LeistungsnachweisFelder.svelte`)**
1. «Neues Modul» und «Modul bearbeiten» nutzen die ganze Breite (höchstens rund 1600 px) statt 800 px. Die Formulare für Termine und Lernzeit bleiben bei 800 px.
2. Oben eine flache Karte «Mit KI aus PDF ausfüllen» mit den zwei Dateifeldern und «PDFs lesen» in einer Zeile.
3. Darunter zwei Spalten. Links: Karte «Modul», darunter Karte «Leistungsnachweise». Rechts: Karte «Termine». **Ohne Termine** steht «Leistungsnachweise» rechts, damit keine leere Spalte bleibt. Unter etwa 1100 px eine Spalte: Modul, Leistungsnachweise, Termine.
4. Reihenfolge in «Modul»: Name · Kürzel, Semester, ECTS · Dozierende und E-Mail nebeneinander · Sprache und Farbe nebeneinander · Präsenzpflicht · **Eigene Notizen direkt darunter**.
5. Das Label «E-Mail» heisst neu **«E-Mail Dozierende»**, überall wo es für Dozierende steht. Platzhalter der Notizen: «Was du dir zum Modul merken willst.»
6. Leistungsnachweise und Termine als leicht getönte, gerundete Blöcke statt dünner Linien.

**B Hinweistext und Limit**
7. Der Satz «Ein PDF genügt · Wird an Claude gesendet … · noch x Importe» fällt weg, auch die ähnliche Zeile bei «Semesterplan importieren». Damit weiterhin klar ist, dass eine KI das PDF liest, steht das «Mit KI» im Titel der Karte (auf der Import-Seite: «Semesterplan mit KI importieren»). Einzelheiten stehen auf `/datenschutz`.
8. Limit pro Konto neu **20 pro Monat** statt pro Semester (Zähler-ID mit dem Monat, Zürcher Zeit). Alte Semester-Zähler nicht migrieren, sie stören nicht. Kontolöschung muss weiterhin beide Arten entfernen. Die Grenze von 300 pro Monat über alle Konten bleibt als Kostenbremse.
9. Nur bei erreichtem Limit eine Meldung: «Du hast diesen Monat alle 20 Importe gebraucht. Ab dem 1. Januar geht es wieder.» (Datum berechnet). Formular und Erfassen von Hand funktionieren weiter. `/datenschutz` («pro Semester») und README anpassen.

**C Präsenzpflicht aus einer Woche**
10. Die Auswahl «Wochentag des Unterrichts» fällt weg (hebt diesen Teil von D63 auf).
11. In der Zeile steht «ganze Woche · 02.–06.11.2026» (Montag bis Freitag der Woche aus `wochenDatum`), ohne «Unsicher», wenn nur der Tag fehlt. Aufgeklappt ist das Datumsfeld leer, mit dem Hinweis «Ohne Datum gilt die ganze Woche.» Trägt man ein Datum ein, gilt nur dieser Tag.
12. Speichern: `datum` = Freitag der Woche und neues Feld `ganzeWoche: true`, nur beim Typ `praesenz`. So bleibt `datum` ein normales Datum, und Sortierung, Duplikate und Fristen ändern sich nicht. Alte Termine ohne das Feld verhalten sich wie bisher.
13. Kalender: an jedem Tag Montag bis Freitag dieser Woche sichtbar, auch über einen Monatswechsel, in der Anzahl aber nur **einmal** gezählt. Kalender-Abo: **ein** ganztägiger Eintrag Montag bis Freitag (`DTEND` = Samstag).
14. «Termin bearbeiten»: Wird das Datum geändert oder geleert oder der Typ gewechselt, fällt `ganzeWoche` weg. Sonst bleibt es. Dasselbe beim Setzen des Datums im Kalender.

**D Terminliste (`ImportListe.svelte`, `ImportZeile.svelte`, `UebungenFrist.svelte`)**
15. «Alle / Keine» fällt weg, beide Male. Alle Termine sind vorausgewählt, ausser erkannte Duplikate (wie bisher, sonst wird beim zweiten Import alles doppelt gespeichert).
16. Die Übungen stehen als letzter Block in derselben Liste, mit Checkbox, Stift-Icon und «12 Übungen». Die Checkbox wählt alle an oder ab; sind nur einige gewählt, steht sie auf «teilweise» (`indeterminate`) und daneben «10 von 12 gewählt».
17. Im selben Block darunter «Abgabe der Übungen jeweils» (Wochentag, Uhrzeit, Woche), darunter zugeklappt «Einzelne Übungen ansehen und ändern» mit den einzelnen Übungen. Der Erklärsatz unter den drei Feldern fällt weg.
18. **Einzeln geänderte Übungen bleiben geschützt.** Heute überschreibt eine spätere Änderung an «Abgabe jeweils» auch Übungen, die man von Hand angepasst hat (`uebernimmFrist`). Neu: Wer Datum oder Uhrzeit einer Übung selbst ändert, bekommt das Etikett «einzeln geändert», und die gemeinsame Frist lässt diese Übung in Ruhe. Die anderen behalten die gemeinsame Frist. Nach einer Fehlermeldung vom Server muss das noch gelten.
19. Dieselbe Liste erscheint bei «Semesterplan importieren» in einem Modul: gleiche Regeln, Breite wie bei A.

**E Tests, Prüfung, Doku**
20. Tests: Monatszähler und Meldung, ganze Woche (Import, Kalender über Monatsgrenze, Zählung, `.ics`, Bearbeiten, alte Daten ohne Feld), geschützte Übungen. `scripts/pruefe-db.js` an den Monatszähler anpassen; Matteo führt es aus.
21. Im Browser bei 390, 1100, 1440 und 1920 px, mit Tastatur und ohne JavaScript (dann alle Übungen offen, Felder bedienbar).
22. D67, README (PDF-Import, Limit, neue Screenshots), Story-Texte, Testplan (A2: Beschreibung und Beobachtungspunkte), KI-Log, `docs/prompts/README.md`, `SCREENSHOTS.md`. Im README Vorher, Entwurf und Ergebnis nebeneinander zeigen (Bilder in `docs/03-decide/mockup-import/`, Ergebnis nach dem Umbau aufnehmen); Entwurf in `docs/sources.md` als eigener Inhalt, mit Claude erstellt. Im README-Ausblick zu 10u den Halbsatz «sagt der Hinweis, dass ein PDF genügt» streichen.

## Nicht in diesem Paket
- Eine einzige PDF-Ablage (10u, zurückgestellt), Änderungen an der KI-Anweisung, am Modell oder am Schema der Antwort

## Modell und Werkzeuge
- Plan-Modus mit Opus, Umsetzung Sonnet. `pr-reviewer` vor dem PR.
- **Reihenfolge:** erst B und C (Logik mit Tests), dann D, dann A. Wird es knapp, sind B, D und A wichtiger als C; ohne C bleibt Präsenzpflicht ohne Datum wie heute.
- **Abweichungen:** Plan-Exploration mit Opus, Planentwurf schon mit Sonnet (Modellwechsel mitten im Plan-Modus). Kein Token für die Modulfarben geändert: Die sieben Farben der App bleiben statt der gedeckten Töne im Entwurf. Zu Punkt 14: Auch eine eingetragene Uhrzeit hebt `ganzeWoche` auf, sonst wäre sie gespeichert, aber nirgends sichtbar, und «nur Freitag» liesse sich nicht wählen (Befund `pr-reviewer`).

## Akzeptanzkriterien
- [ ] Seite entspricht dem Entwurf, ohne Seitwärts-Scrollen auf dem Handy
- [ ] Präsenzpflicht der Woche 8 steht im Kalender Montag bis Freitag, zählt als ein Termin
- [ ] Übung einzeln ändern, dann die gemeinsame Frist ändern: Die einzelne bleibt, die anderen folgen
- [ ] Kein Hinweis auf die Anzahl Importe, ausser das Limit ist erreicht
- [ ] Die Test-PDFs aus A2 ergeben weiterhin Projektskizze 19.03.2027, Zwischenprüfung 15.04.2027 und Projektbericht 30.05.2027 (Matteo auf der Preview)
- [ ] `pruefe-db.js` ohne Fehler (Matteo)

## Ergebnis & eigene Anpassungen
Umgesetzt in der Reihenfolge B, C, D, A, je ein Commit mit Tests. Ergebnisbild: [`2026-12-30_import_ergebnis.png`](../03-decide/mockup-import/2026-12-30_import_ergebnis.png).

- «Einzeln geändert» ist ein verstecktes Feld je Zeile (`einzeln-<n>`); darum übersteht der Schutz auch eine Fehlermeldung vom Server.
- Die Präsenzwoche braucht im Kalender eigene IDs je Tag, sonst hätte sich beim Klick das Fenster eines anderen Tages geöffnet.
- Erst im Browser gefunden und behoben: Die Statuszeile schob den Titel der PDF-Karte aus der Reihe, bei 1100 px stand «PDFs lesen» allein, der siebte Farbpunkt brach um.
- Offen für Matteo: Preview mit den Test-PDFs aus A2, `pruefe-db.js`. «Termin bearbeiten» zeigt bei einer ganzen Woche den Freitag und darüber einen Hinweis auf die Woche.
