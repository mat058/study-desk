# 10l – Wöchentliche Übungen: gemeinsame Frist und aufklappbare Gruppe

**Datum:** 2026-12-24 · **Phase:** Prototype (Erweiterung) · **Issue:** #108 (Teil von #41) · **Vorgänger:** 10g Teil B (PR #104, muss gemergt sein) · **Entscheid:** nächste freie Nummer

## Anlass (Matteo, Test auf der Preview von PR #104, 24.12.)
Bei 3Pt findet die KI 12 Übungen und setzt als Datum den Sonntag der Woche. Abgabe war aber immer am Dienstag der Folgewoche, 23:59. Zwölf Daten von Hand zu ändern ist mühsam. Zudem füllen die Übungen die Liste, sie sollen zusammengeklappt sein.

## Vorentscheide
**Gemeinsame Frist beim Import** (Import-Seite und «Neues Modul»)
- Über den Übungen: «Abgabe jeweils: [Sonntag] [23:59] [gleiche Woche | nächste Woche]». Standard: Sonntag, gleiche Woche, Uhrzeit leer (gilt wie bisher als 23:59). Eine Änderung setzt sofort Datum und Uhrzeit der betroffenen Zeilen, einzelne Zeilen kann man danach weiter anpassen.
- Betroffen sind nur Übungen, deren Datum aus einer Woche abgeleitet ist. Steht im PDF ein festes Datum, bleibt es. Dafür liefert die KI ein eigenes Feld `datumAusWoche` (true/false), nicht am Hinweistext erkennen.
- Gerechnet wird immer ab dem ursprünglichen Datum der Zeile, nie ab dem schon verschobenen. Sonst wandert die Frist bei jeder Änderung weiter.
- Reine Funktion in `datum.js`, Tests zuerst: Woche beginnt am Montag, Monats- und Jahreswechsel, Sommerzeit.
- Braucht JavaScript. Ohne JavaScript fehlt die Leiste, die Daten lassen sich einzeln ändern.
- Wer später denselben Plan nochmals importiert, bekommt wieder Sonntage: Übungen mit gleichem Titel müssen trotzdem als «Schon vorhanden» gelten.

**Gruppe «Übungen»**
- Ab 3 Übungen eine aufklappbare Gruppe (`<details>`, geht ohne JavaScript), darunter wie bisher einzeln.
- Import: «12 Übungen · 0 gewählt» mit eigenem «Alle / Keine». Bei einem Fehler in einer Zeile ist die Gruppe offen.
- Modul-Space: «Übungen · 8 von 12 erledigt · nächste 22.12.», bei Überfälligen auch deren Zahl. Zu, ausser ein Termin darin ist mit `?termin=<id>` geöffnet oder der Anker zeigt darauf. Prüfungen, Abgaben und der Rest stehen weiterhin einzeln darüber.
- Seite «Termine», Kanban und Dashboard bleiben unverändert.

**Pass/Fail bei Übungen** (Matteo, 24.12.)
- «Erledigt» genügt. Bei Übungen entfällt das Feld «Ergebnis» in den Termin-Details und im Formular, der Status sagt alles. Schon gespeicherte Ergebnisse bleiben erhalten. Bei Prüfungen, Abgaben und Präsentationen bleibt das Feld freiwillig.
- «Datum aus der Woche abgeleitet» ist kein Hinweis aus dem PDF: nicht mehr als Hinweis speichern, nur in der Vorschau beim Datum zeigen.

**Semesterbeginn:** keine Eingabe und keine Websuche. Alle vier Semesterprogramme nennen Daten zu den Wochen bzw. Terminen. Steht in einem PDF nur «Woche 5» ohne Datum, bleibt der Termin wie bisher offen.

**Nicht dabei:** Frist für schon gespeicherte Übungen gemeinsam ändern, wiederkehrende Termine von Hand anlegen.

## Auftrag
Branch `feat/uebungen`. Plan im Plan-Modus und auf Freigabe warten. 3Pt, 3DA und 3ITPM nachmessen. Browser (Desktop, 375 px, Tastatur, ohne JavaScript), `pr-reviewer`, PR. Kein Merge ohne «merge #Nr».

## Akzeptanzkriterien
- [x] 3Pt: «Dienstag, 23:59, nächste Woche» gibt Übung 1 → 22.09.2026 und Übung 12 → 22.12.2026
- [x] Mehrmals umstellen und zurück auf Sonntag ergibt wieder die ursprünglichen Daten
- [x] Übung mit festem Datum im PDF verschiebt sich nicht
- [x] Zweiter Import nach dem Verschieben wählt keine Übung doppelt vor
- [x] Übung mit Pass/Fail: kein Feld «Ergebnis», «Erledigt» genügt; bei einer Prüfung ist das Feld da
- [x] Modul-Space: Gruppe ohne Maus und ohne JavaScript bedienbar, Status und Details darin funktionieren
- [x] README 4.1.3, Entscheid, Messung, Screenshots nur mit fiktivem PDF, KI-Log

## Modell und Werkzeuge
- **Plan und Review:** Opus · **Umsetzung:** Sonnet

## Ergebnis & eigene Anpassungen
Ausgeführt am 24.12.2026 (Plan Opus, Umsetzung Sonnet 5.6), Issue #108, Entscheid D55.
- Die Leiste steht über der **zugeklappten** Gruppe, damit man sie ohne Aufklappen sieht.
- Zusatz: Nach einem Statuswechsel im Modul-Space führt die Weiterleitung auf `#termin-<id>`, sonst wäre die Gruppe wieder zu.
- Zusatz nach dem Browsertest: Eine gespeicherte Übung in derselben oder nächsten Woche mit anderem Titel gilt als «Vielleicht vorhanden».
- Abnahme durch Matteo auf der Deploy-Preview von PR #111 (24.12.): 3Pt mit «Dienstag, 23:59, nächste Woche», Daten stimmen; Gruppe im Modul, Status und Details OK. Dauer auf Netlify nicht notiert. Danach gemergt.
- Nachweise: README 4.1.3, Messung in `docs/extensions/2026-12-23_pdf-import-messung.md`.
