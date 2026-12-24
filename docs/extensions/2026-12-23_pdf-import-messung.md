# Messung: PDF-Import mit KI (10f, #41)

Wie zuverlässig liest Claude die Semesterprogramme? Gemessen am 23.12.2026 **lokal** (Dev-Server, echte API), Modell `claude-haiku-5-5`, Effort `low`, Zeit und Tokens aus dem Server-Log. Die vier PDFs gehören der ZHAW und liegen nicht im Repository; hier steht nur eine eigene Zusammenfassung.

## Ergebnis mit der endgültigen Anweisung

| PDF | Erwartet | Gefunden | Falsch oder erfunden | Dauer | Tokens ein / aus |
|---|---|---|---|---|---|
| 3DA | Projektabgabe 10.01.2027, 23:59; Präsentation ohne festes Datum | beides, dazu die Modulprüfung ohne Datum | 0 | 5,2 s | 10 800 / 1 043 |
| 3ITPM | Ideenbeschreibung 27.09., LN 1 15.10., LN 3 03.12., LN 2 20.12.; fakultativ 19.11. und 23.11. | alle 6, dazu die Anmeldung zur Besprechung LN 1 ohne Datum | 0 | 6,7 s | 6 718 / 1 663 |
| 3Pt | Übungen 1–12 (Datum aus der Woche), Prüfung in Woche 8 ohne Uhrzeit | alle 13, alle als unsicher markiert | 0; die im PDF fehlende Projektabgabe wurde nicht erfunden | 9,4 s | 6 381 / 2 561 |
| 3PMo | ein Eintrag pro Woche trotz sechs Kleinklassen-Terminen | 13 Einträge (Wochen 1–13), Datum leer, mögliche Termine im Hinweis | 0 | 13,2 s | 11 128 / 3 458 |
| Fiktives Programm FS27 (eigenes PDF) | 10 Leistungen | alle 10, in drei Läufen (Zahlen der ersten zwei) | 0 | 9,5 s / 9,1 s | 5 692 / 2 605 und 2 439 |
| Wochenmenü (kein Semesterprogramm) | Ablehnung | abgelehnt, in 11 Läufen | – | rund 1 s | 3 243 / 25 |

## Was die Messung geändert hat

Der erste Lauf fand alle Pflichttermine von 3DA und 3ITPM, zeigte aber drei Lücken:

1. **3Pt:** Die zwölf Übungen fehlten, weil im PDF nichts von einer Abgabe steht.
2. **3Pt:** «Arbeiten am Einzelprojekt» kam als Abgabe ohne Datum.
3. **3ITPM:** Die fakultative Anmeldung vom 23.11. fehlte.

Danach wurde die Anweisung (`ANWEISUNG` in `src/lib/server/ki-import.js`) genauer: Übungen mit eigener Nummer kommen je einzeln, Anmeldefristen zählen mit, Arbeitsphasen sind keine Abgabe. Beim zweiten Lauf waren alle drei Lücken weg. 3PMo lief nur mit der neuen Fassung.

## Kosten

Bei $0.10 (Eingabe) und $0.50 (Ausgabe) pro Million Tokens kostet der teuerste gemessene Import (3PMo) rund 0,3 US-Cent. Alle Läufe zusammen kosteten rund 2 US-Cent. Der schlimmste Fall ist begrenzt: 300 Importe pro Monat mit je höchstens 60 000 Tokens Eingabe und 16 000 Tokens Ausgabe ergeben rund $4.20.

## Grenzen

- Pro PDF nur ein oder zwei Läufe. Die Ergebnisse können bei gleichem PDF leicht abweichen: Titel lauteten im zweiten Lauf teils anders («Quick Check» / «Quick Check Datenbanken»). Duplikate wurden damals nur bei gleichem Titel und Datum erkannt (seit 10g anders, D48).
- Die Anweisung wurde an denselben PDFs verbessert, mit denen gemessen wurde. Die einzige unabhängige Probe ist das fiktive Programm, und das stammt vom gleichen Autor (Claude).
- Kein Vergleich mit Effort `medium` oder mit Sonnet: Haiku fand mit `low` schon alles Erwartete, mehr Aufwand hätte nur Zeit und Geld gekostet.
- Auf Netlify wurde nicht mit Zeitmessung getestet, siehe den nächsten Abschnitt.

## Test auf der Netlify-Preview (Matteo, 23.12.)
| PDF | Ergebnis | Dauer |
|---|---|---|
| 3DA | OK | nicht notiert |
| 3PMo (längster Lauf lokal, 13,2 s) | getestet | nicht notiert |

Der Import lief innerhalb des Zeitlimits durch. Wie viel Reserve zu den 45 s bleibt, ist ohne Zahl nicht bekannt.

## Nachmessung für 10g (23.12., nach Ergänzung der Anweisung um `woche`)
Anlass: Gleiche Titel bekommen die Woche angehängt, dafür liefert die KI ein neues Feld `woche` (D48). Lokal, gleiches Modell und gleicher Effort.

| PDF | Erwartet | Gefunden | Falsch oder erfunden | Dauer | Tokens ein / aus |
|---|---|---|---|---|---|
| 3DA | Projektabgabe 10.01.2027, Präsentation und Modulprüfung ohne Datum | alle 3 | 0 | 7,4 s | 10 872 / 1 231 |
| 3PMo, Lauf 1 | 13 Einträge (Wochen 1–13), Datum leer | 13 | 0 | 13,8 s | 11 200 / 3 679 |
| 3PMo, Lauf 2 | dasselbe, `woche` kontrolliert | 13, `woche` = 1 bis 13 | 0 | 12,1 s | 11 200 / 3 315 |
| Fiktives Programm FS27 | 10 Leistungen, 3 ohne Datum | alle 10 | 0 | 11,4 s | 5 764 / 3 039 |

- **3PMo:** Die Titel lauteten in beiden Läufen «Übung zu GK 1» bis «GK 13», teils mit «– Quick Check» oder «– Präsentation». Sie sind damit schon eindeutig, angehängt wurde nichts. Dass «(Woche N)» bei gleichen Titeln angehängt wird, ist mit Unit-Tests belegt, nicht mit einem echten Lauf.
- `woche` wurde für Lauf 2 mit einer vorübergehenden Log-Zeile geprüft (nur die Zahlen, kein Text aus dem PDF); die Zeile ist wieder entfernt.
- Dauer und Tokens sind ähnlich wie bei 10f. Die neue Anweisung auf Netlify: siehe unten.

## Test der Preview von PR #96 (Matteo, 23.12.)

| PDF | Ergebnis | Dauer |
|---|---|---|
| 3DA | OK, alle drei Einträge (Projektabgabe, Präsentation und Modulprüfung) | nicht notiert |

Damit lief die Anweisung mit dem Feld `woche` auch auf Netlify. 3PMo wurde dort mit der neuen Fassung nicht geprüft.

## Nachmessung für 10h (23.12., Monat, Ort und Gewichtung)
Lokal, gleiches Modell und gleicher Effort. Die Anweisung wurde um `JJJJ-MM`, `ort` und `gewichtung` ergänzt.

| PDF | Erwartet | Gefunden | Falsch oder erfunden | Dauer | Tokens ein / aus |
|---|---|---|---|---|---|
| 3DA | wie bei 10g, neu mit Gewichtung | alle 3 mit Gewichtung, Präsentation mit Ort | 0 | 5,9 s | 11 140 / 1 219 |
| 3Pt | Übungen 1–12, Prüfung ohne Uhrzeit | alle 13 | 0 | 10,1 s | 6 721 / 2 783 |
| Fiktives Programm FS27 (neue Fassung) | 11 Leistungen, davon eine «im Mai 2027» | alle 11; Monat, Ort und Gewichtung richtig | 0 | 11,7 s | 6 101 / 3 129 |

- **Ein Fehler im ersten Lauf:** Die neue Monats-Regel verdrängte beim fiktiven Programm die Wochen-Regel, drei Übungen kamen ohne Datum (12,0 s, 6 035 / 3 153). Nach der Trennung der beiden Regeln stimmte es. 3DA und 3Pt wurden danach nochmals gelesen.
- **3Pt ohne Nacharbeit:** Alle 13 Termine sind vergangen. «Alle auswählen» und «Übernehmen» speicherten 13 Einträge ohne Korrektur, auch die Prüfung ohne Uhrzeit.
- **Grenze der Duplikat-Erkennung:** Beim zweiten Import von 3DA wurde nur 1 von 3, bei 3Pt 12 von 13 als vorhanden erkannt, weil die KI die Titel anders formulierte.
- Auf der Netlify-Preview ist diese Fassung noch nicht geprüft.

## Nachmessung für 10j Teil A (23.12., Feld `bewertung`, ohne `fundstelle`)
Lokal, gleiches Modell und gleicher Effort, mit der endgültigen Anweisung. Alle in ein leeres Modul gelesen.

| PDF | Erwartet | Gefunden | Falsch oder erfunden | Dauer | Tokens ein / aus |
|---|---|---|---|---|---|
| 3DA | 3 Einträge mit Gewichtung | alle 3 | 0 | 5,6 s | 11 249 / 1 136 |
| 3ITPM | wie bei 10f | alle 7 | 0 | 7,9 s | 7 167 / 1 983 |
| 3Pt | Übungen 1–12, Prüfung ohne Uhrzeit | alle 13 | 0 | 9,4 s | 6 830 / 2 516 |
| 3PMo | 13 Einträge ohne Datum | alle 13 | 0 | 14,7 s | 11 577 / 3 903 |
| Fiktives Programm FS27 (10h-Fassung) | 11 Leistungen | alle 11 | 0 | 12,0 s | 6 210 / 2 815 |

- **Ein Fehler vor dem Zusatz:** Beim fiktiven Programm fehlte die freiwillige Abgabe «Mockup für Feedback einreichen» in zwei von zwei Läufen (13,2 s und 10,4 s; 6 159 Tokens ein, 2 982 und 2 524 aus). Nach einem Satz zu freiwilligen Leistungen in der Anweisung waren es wieder alle 11. Die Anweisung wurde damit erneut an einem PDF verbessert, mit dem gemessen wird.
- **Duplikate:** Zweiter Import von 3DA: nichts vorgewählt (2 «Schon vorhanden», 1 «Vielleicht vorhanden», weil die KI den Titel anders formulierte; bei 10h war nur 1 von 3 erkannt worden). Erster Import von 3PMo und 3Pt: nichts als vorhanden abgewählt (bei 3Pt sind alle Termine vergangen und darum wie bisher abgewählt).
- Auf der Preview von PR #100 von Matteo getestet (23.12.): Ziehen aus dem Finder, Import von 3DA, Hinweis und Termin ohne Datum OK; Dauer nicht notiert.

## Nachmessung für 10j Teil B (23.12., Typ «Präsenzpflicht»)
Lokal, gleiches Modell und gleicher Effort, über die echte Import-Action, in ein leeres Modul gelesen.

| PDF | Erwartet | Gefunden | Falsch oder erfunden | Dauer | Tokens ein / aus |
|---|---|---|---|---|---|
| 3Pt | 13 Einträge; Präsenzpflicht (Wochen 8 und 14) nur als Hinweis | 13; Hinweis bei Übung 8 und Übung 12, kein zweiter Eintrag | 0 | 8,6 s | 7 149 / 2 335 |
| 3ITPM (3 Läufe) | 6 Leistungen, die Besprechung LN 1 und ein Eintrag «Präsenzpflicht» (Woche 14) | in allen drei Läufen 8 Einträge, Präsenzpflicht je einmal | 0 | 10,6–11,1 s | 7 486 / 2 620–2 762 |
| 3DA | 3 Einträge, keine Präsenzpflicht | alle 3, keine Präsenzpflicht | 0 | 8,1 s | 11 568 / 1 471 |

- **Ein Fehler vor dem Zusatz:** Mit der ersten Ergänzung kam bei 3ITPM in 2 von 3 Läufen die Unterrichtsstunde «HBP Project Management Simulation» als eigener Eintrag. Mit der Anweisung von `main` passierte das in 0 von 3 Läufen. Nach dem Satz «Unterricht … für den nichts abzugeben oder zu prüfen ist» war es wieder 0 von 3; in einem Lauf steht die Simulation in Klammern im Titel von LN 3.
- **Schwankung:** Die Besprechung LN 1 heisst je nach Lauf «Anmeldung» oder «Besprechung», mit Datum aus Woche 8 oder ohne Datum. Das war schon vor der Änderung so.
- Die Anweisung wurde wieder an PDFs verbessert, mit denen gemessen wird. Das fiktive Programm und 3PMo wurden nicht neu gelesen. Auf der Netlify-Preview ist diese Fassung noch nicht geprüft.

## Messung für 10g Teil B «Modul aus PDFs» (23.12., ein Aufruf mit beiden PDFs)
Lokal, `claude-haiku-5-5`, gleicher Effort, über die Oberfläche in Headless-Chrome, Stand nach dem Merge von 10j C. Dauer = KI-Aufruf laut Server-Log.

| PDFs | Ergebnis | Dauer | Tokens ein / aus |
|---|---|---|---|
| 3DA, beide | DA, HS26, 6 ECTS, Dozierende, 60 % (60 Min., open book) und 40 %; Prüfung einmal; 3 Termine | 10,5 s | 21 761 / 2 221 |
| 3ITPM, beide | 70 / 20 / 10 % und Pass/Fail 0 %; 8 Termine, vergangene abgewählt | 15,6 s | 16 761 / 4 101 |
| 3Pt, beide | 50 / 50 % und Übungen Pass/Fail 0 %; 14 Termine, vergangene abgewählt | 18,6 s | 18 545 / 5 137 |
| Fiktiv (FS27), beide | DPE, 60 / 40 / 0 %, 11 Termine | 13,9 s | 10 119 / 3 755 |
| nur Modulbeschreibung 3DA | Modulfelder, Nachweise, Prüfung und Präsentation | 6,1 s | 12 538 / 1 342 |
| nur Semesterprogramm 3DA | 3 Termine, Sprache und Präsenzpflicht leer | 9,3 s | 13 115 / 1 936 |

- **Einschränkung «nichts erfunden»:** Das Semesterprogramm 3DA nennt keinen Modulnamen. In einem Lauf blieb das Feld leer, in einem anderen stand «Data Analytics», aus dem Inhalt abgeleitet. Die Angabe stimmt, ist aber nicht abgeschrieben; man prüft sie vor dem Speichern.
- Zwischen zwei Läufen schwanken Titel und Formulierungen.
- Auf der Preview von PR #104 von Matteo getestet (24.12.): neues Design, 3Pt mit beiden PDFs gelesen und gespeichert, Termine und Details im Modul OK; Dauer nicht notiert (Ziel unter 30 s damit nicht belegt).

## Nachmessung für 10l (24.12., neues Feld `datumAusWoche`)
Lokal, gleiches Modell und gleicher Effort, über «Semesterplan importieren» in ein leeres Modul (HS26).

| PDF | Erwartet | Gefunden | Falsch oder erfunden | Dauer | Tokens ein / aus |
|---|---|---|---|---|---|
| 3Pt | Übungen 1–12 aus der Woche, Prüfung ohne Uhrzeit | alle 13, alle mit `datumAusWoche` | 0 | 9,7 s | 7 269 / 2 654 |
| 3DA | 3 Einträge, Projektabgabe mit festem Datum | alle 3, keiner aus der Woche | 0 | 8,0 s | 11 688 / 1 637 |
| 3ITPM | feste Daten bleiben fest | 8 Einträge; aus der Woche nur die Besprechung LN 1 und die Präsenzpflicht | 0 | 11,3 s | 7 606 / 2 669 |
| Fiktiv «Übungen» (FS27) | 12 Übungen aus der Woche, Prüfung und Zusatzübung mit festem Datum | alle 14, richtig getrennt | 0 | 12,1 s | 6 393 / 2 784 |

- **3Pt, gemeinsame Frist:** «Dienstag, 23:59, nächste Woche» ergibt Übung 1 → 22.09.2026 und Übung 12 → 22.12.2026. Gespeichert und nochmals importiert (9,2 s; 7 269 / 2 439): 13 von 13 «Schon vorhanden», auch «Alle» wählt nichts.
- **Kein Hinweis «Datum aus der Woche abgeleitet»** mehr in den Antworten; die Vorschau zeigt das aus dem neuen Feld.
- **Ein Fund:** Beim fiktiven Programm hiessen die Übungen über «Neues Modul» «… (Testat)», beim zweiten Import über die Importseite ohne den Zusatz. Weil die Daten verschoben waren, wurden alle 12 wieder vorgewählt. Seitdem gilt eine gespeicherte Übung in derselben oder nächsten Woche als «Vielleicht»; danach war nichts mehr vorgewählt.
- Auf der Netlify-Preview noch nicht geprüft.
