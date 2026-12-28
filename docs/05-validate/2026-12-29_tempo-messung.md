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

Von Matteo in den Chrome-DevTools abgelesen (Anleitung unten). Noch nicht gemessen.

| Seite | Median ms |
|---|---|
| Dashboard | |
| Termine | |
| Modul | |
| Statuswechsel (POST + Seite) | |
| Kaltstart Termine | |
| `/abmelden` mit Session | |
| `/abmelden` ohne Session | |

Region der Netlify-Funktion: offen · Region Atlas: offen

## Klickanleitung (Netlify)

1. Deploy-Preview des PR in Chrome öffnen und mit dem Test-Konto anmelden.
2. DevTools öffnen (`⌥⌘I`), Reiter **Network**, **Preserve log** ankreuzen, Filter **Doc**.
3. **Kaltstart:** Nach mindestens 30 Minuten ohne Aufruf `/abgaben` laden, Spalte **Time** notieren.
4. Dashboard, `/abgaben` und eine Modulseite je 10-mal mit `⌘R` laden, Zeiten notieren.
5. **Statuswechsel:** Auf `/abgaben` bei einem Termin den Status 10-mal ändern (Offen ↔ Erledigt, mit dem Filter «Alle»). Pro Klick die Zeit des POST und des folgenden GET zusammenzählen.
6. `/abmelden` in der Adresszeile 10-mal laden (zeigt Fehler 405, das ist richtig: Es wird nur die Session geprüft). Danach dasselbe in einem privaten Fenster.
7. Median: die 10 Werte sortieren, Mittel aus dem 5. und 6.
8. Regionen: in Netlify bei den Projekteinstellungen nach «Functions region» suchen; in Atlas steht die Region beim Cluster.
