# Tempo-Messung (#78, Befund P7)

Lokale Werte und Werte auf Netlify stehen in getrennten Tabellen und werden nicht verglichen: Rechner, Weg zur Datenbank und Kaltstart sind verschieden.

## Wie gemessen wird

- Test-Konto `ap10n-test@example.com` mit 5 Modulen und 40 Terminen (angelegt durch `scripts/messe-tempo.js`).
- «Statuswechsel» = Formular senden **und** die Zielseite neu laden.
- Je Seite 10 Aufrufe, angegeben ist der Median. Der Kaltstart (erster Aufruf nach Neustart) ist getrennt.

## Lokal (Vorher, Stand `c416d37`, 29.12.2026)

Fertiger Build mit `vite preview` auf einem Mac (M4 Pro, Node 24), Datenbank MongoDB Atlas.

| Seite | DB-Aufrufe | Median ms (Lauf 1 / Lauf 2) |
|---|---|---|
| Dashboard | 4 | 84 / 86 |
| Termine | 4 | 90 / 91 |
| Modul | 4 | 81 / 83 |
| Statuswechsel | 9 (POST 5 + Seite 4) | 179 / 186 |

- Anmeldeprüfung allein (2 Aufrufe: Session, dann User): 36 ms, also etwa **18 ms pro Datenbank-Aufruf**.
- Kaltstart «Termine» (3 Neustarts): 627, 426, 495 ms. Dabei kommen 2 Aufrufe für die Indizes dazu.
- Alle Aufrufe laufen nacheinander. 4 × 18 ms erklären den grössten Teil der gut 80 ms.
- Login-Hintergrundbild: 622 KB (nur auf Login und Registrieren).

## Netlify-Preview (Vorher)

Preview von PR #115 mit dem alten Code, 29.12.2026, Chrome, von Matteo mit `scripts/messe-tempo-browser.js` gemessen. Median aus 10 Aufrufen.

| Seite | Median ms | Bereich ms |
|---|---|---|
| Dashboard | 539 | 530–652 |
| Termine | 714 | 548–825 |
| Modul | 591 | 527–696 |
| Statuswechsel (POST + Seite) | 1331 | 1241–1572 |
| `/abmelden` mit Session | 338 | 329–367 |
| `/abmelden` ohne Session | 149 | 140–209 |

![Konsolenausgabe der angemeldeten Messung](2026-12-29_tempo-netlify-vorher.png)

Der Beleg zeigt den angemeldeten Lauf; der Wert «ohne Session» stammt aus dem abgemeldeten Lauf.

- Anmeldeprüfung allein (2 Datenbank-Aufrufe): 189 ms, also rund **95 ms pro Datenbank-Aufruf** (lokal 18 ms).
- Kaltstart nicht gemessen.
- Region der Netlify-Funktion: `cmh` (Ohio), im Free-Plan nicht änderbar. Region Atlas damals: Frankfurt (`eu-central-1`).

## Netlify-Preview (nach #78, Datenbank noch in Frankfurt)

Preview von PR #115 mit Stand `25ad1fd` (gleichzeitige Abfragen und Indizes), gleiches Konto und Skript, angemeldet, von Matteo gemessen.

| Seite | Vorher ms | Nach #78 ms | Bereich nach #78 | Differenz |
|---|---|---|---|---|
| Dashboard | 539 | 459 | 436–581 | −80 |
| Termine | 714 | 495 | 440–726 | −219 |
| Modul | 591 | 443 | 428–754 | −148 |
| Statuswechsel (POST + Seite) | 1331 | 1089 | 1050–1265 | −242 |
| `/abmelden` mit Session | 338 | 337 | 326–500 | −1 |

![Konsolenausgabe nach #78](2026-12-29_tempo-netlify-nachher-78.png)

- `/abmelden` dient als Kontrolle: Die Anmeldeprüfung wurde nicht geändert und dauert gleich lang.
- Der Gewinn bei «Termine» ist vermutlich überschätzt: Der Vorher-Wert streute stark (548–825).
- Dashboard und Modul liegen bei etwa ein bis anderthalb gesparten Wartezeiten zu je rund 95 ms, der Statuswechsel bei etwa zweieinhalb.
- Grenze: Ob sich der Kaltstart ändert (jetzt vier Indizes, gleichzeitig angelegt), ist nicht gemessen.

## Lokal (Nachher)

Weggelassen: Seit dem [Umzug der Datenbank](2026-12-29_db-umzug.md) ist der Weg vom Mac zur Datenbank länger. Lokale Werte vorher und nachher sind nicht mehr vergleichbar.

## Netlify-Preview (nach dem Umzug der Datenbank)

Preview von PR #115 um 15:09, angemeldet, gleiches Konto und Skript, von Matteo gemessen. Der Stand enthält auch #110 und den neuen Treiber (#95).

![Konsolenausgabe nach dem Umzug](2026-12-29_tempo-netlify-nach-umzug.png)

## Netlify: alle drei Messungen

Median aus 10 Aufrufen in ms.

| Seite | Vorher | Nach #78 | Nach Umzug | Bereich nach Umzug | Vorher → Umzug |
|---|---|---|---|---|---|
| Dashboard | 539 | 459 | 209 | 192–222 | −330 (−61 %) |
| Termine | 714 | 495 | 197 | 188–304 | −517 (−72 %) |
| Modul | 591 | 443 | 193 | 185–222 | −398 (−67 %) |
| Statuswechsel (POST + Seite) | 1331 | 1089 | 428 | 391–544 | −903 (−68 %) |
| `/abmelden` mit Session | 338 | 337 | 174 | 165–209 | −164 (−49 %) |

- Den grössten Teil bringt der Umzug, nicht der Code.
- Der Gewinn bei «Termine» ist vermutlich überschätzt: Der Vorher-Wert streute stark (548–825).
- «Ohne Session» wurde nach dem Umzug nicht neu gemessen. Mit dem früheren Wert (149 ms) gerechnet dauert ein Datenbank-Aufruf noch rund 12 ms statt 95 ms.

## Messanleitung (Netlify)

Das Node-Skript kommt nicht in die Preview, weil Netlify sie nur angemeldet öffnet. Darum läuft die Messung im Browser.

1. Deploy-Preview des PR in Chrome öffnen und in StudyDesk **abgemeldet** auf `/login` die DevTools-Konsole öffnen (`⌥⌘J`).
2. Inhalt von `scripts/messe-tempo-browser.js` einfügen, Enter. Ergebnis: `/abmelden` ohne Session.
3. Mit dem Test-Konto anmelden und auf dem Dashboard dasselbe wiederholen.
4. Ausgabe aus der Konsole in die Tabelle übernehmen.

Das Skript wechselt den Status eines Termins 10-mal und stellt ihn am Schluss wieder her. Darum nur mit dem Test-Konto verwenden.
