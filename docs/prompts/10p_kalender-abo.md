# 10p – Kalender in der Sidebar, kürzere Beschriftungen, Notenpunkte, Kalender-Abo (.ics)

**Datum:** 2026-12-29 · **Phase:** Prototype (Erweiterung vor dem Usability-Test) · **Issues:** #43 (Abo, US-27), für Teil A und B ein kleines neues Issue · **Vorgänger:** 10o (muss gemergt sein) · **Entscheid:** D60 · **Mockup:** M16 und M18

> Letztes Paket vor dem Einfrieren (#14). Ist Teil C bis Do 31.12.2026 abends nicht fertig und geprüft, werden nur A, B und D gemergt und C kommt nach dem Usability-Test.

## Ziel
Der Kalender ist mit einem Klick erreichbar, der Filter ist sofort verständlich, und die Termine aus StudyDesk erscheinen automatisch im eigenen Kalender (Apple, Google).

## Teil A – Kalender in der Sidebar
- Neuer Eintrag «Kalender» direkt unter «Termine», Ziel `/abgaben?ansicht=kalender`. Keine neue Seite, keine neue Adresse.
- Markiert ist genau **ein** Eintrag: im Kalender «Kalender», in Liste und Kanban «Termine». `istAktiv` kennt heute nur den Pfad und braucht dafür auch die Ansicht. Unterseiten von `/abgaben` gehören weiterhin zu «Termine». Tests zuerst.
- «Einstellungen» kommt zu den anderen Einträgen, als **letzter** (Wunsch Matteo nach dem Test der Preview von PR #119: unten über dem Namen übersieht man sie). Reihenfolge: Dashboard, Termine, Kalender, Module, Noten, Einstellungen. Der getrennte Block `.unten` und die eigene Konstante fallen weg. Abweichung vom Mockup M16 in D60 und README 3.4 festhalten, betroffene Screenshots erneuern.
- Der Umschalter Liste/Kanban/Kalender bleibt. Titel (`h1` und `<title>`) im Kalender: «Kalender».
- Icon `calendar` aus Lucide v1.84.0, gleiche Quelle wie die anderen (`docs/sources.md`).

## Teil B – Kürzere Beschriftungen
- «Offen + In Arbeit» heisst neu **«Offen»** (Entscheid Matteo, 29.12.) (`STATUS_FILTER` in `src/lib/abgaben.js`). Nur das Label: Der Wert `aktiv`, die Adresse und das Verhalten bleiben gleich.
- Der Filter zeigt weiterhin auch Termine «In Arbeit». Das passt zur Karte «Offen» im Modul («inkl. in Arbeit»). In D60 festhalten und im Usability-Test beobachten, ob es jemand verwechselt. Sichtbare Texte und aktuelle Doku nachziehen, alte Protokolle und Berichte nicht ändern.

- Seite «Noten»: Der Knopf «+ Frühere Module» heisst neu **«+ Frühere Semester»** (Wunsch Matteo, 29.12.). Titel und Texte der Seite dahinter (`/noten/nachtragen`), Leer-Zustand und Verweise in Meldungen prüfen und wo nötig anpassen, damit überall dasselbe Wort steht. Adresse und Verhalten bleiben gleich. Dort trägt man weiterhin einzelne Module ein; wo es um diese geht, bleibt «Modul».

## Teil C – Kalender-Abo (.ics), nur von StudyDesk zum Kalender

**Nicht enthalten (D60, bestätigt D18):** Termine aus Apple oder Google nach StudyDesk holen. Ein Abo ist immer nur lesend. Für die Gegenrichtung müsste man den privaten Kalender öffentlich freigeben, der Server müsste fremde Adressen abrufen, und private Termine hätten weder Modul noch Typ.

**Link**
- Öffentliche Route `/abo/<token>.ics`, ausserhalb von `(app)`, weil Kalender-Programme sich nicht anmelden können. Der Link selbst ist der Schlüssel.
- Token: 32 zufällige Bytes wie bei der Session-ID, Feld `icsToken` am User, eindeutiger Index nur für vorhandene Werte. Im Klartext gespeichert, damit man den Link wieder anzeigen kann. Ein Hash brächte hier nichts: Wer die Datenbank lesen kann, sieht die Termine ohnehin.
- Standard: kein Link. In den Einstellungen Karte «Kalender-Abo» mit «Link erstellen», danach Link, «Link kopieren», «In Kalender öffnen» (`webcal://`), «Link erneuern» (der alte gilt sofort nicht mehr) und «Abo beenden». Dazu ein Satz: Wer den Link kennt, sieht die Termine.
- Ohne JavaScript bleibt der Link markier- und kopierbar.
- Unbekannter oder alter Token: 404, immer gleich. Token nie loggen. `cache-control: private, no-store`.
- Im Demo-Konto erlaubt (nur erfundene Daten, nur lesend).
- `db.js`: Suche über den Token liefert nur die `userId`; die Termine kommen über die vorhandenen Funktionen mit `userId`.

**Inhalt**
- Nur unerledigte Termine mit genauem Datum (M18: «Aus: nur offene und laufende Abgaben»). Nur Monat oder offenes Datum lässt sich im Kalender nicht darstellen und fehlt; das steht bei der Karte.
- Titel «PT · Prüfung: Zwischenprüfung», dazu Ort. **Keine Notizen, Hinweise oder Noten.**
- Ohne Uhrzeit ganztägig (`VALUE=DATE`, Ende = Folgetag). Mit Uhrzeit in UTC umgerechnet aus `Europe/Zurich`, Sommer- und Winterzeit testen.
- Reine Logik in `src/lib/ics.js` ohne Bibliothek: CRLF, Zeilen über 75 Bytes umbrechen (Umlaute nicht zerschneiden), `\ ; ,` und Zeilenumbrüche maskieren, stabile `UID` pro Termin, `DTSTAMP`. Ein Titel darf nie neue Kalenderzeilen einschleusen.
- `text/calendar; charset=utf-8`.

**Datenschutz-Seite:** Abo erwähnen (freiwillig, Link ist geheim zu halten, widerrufbar).

## Teil D – Notenpunkte und eigene Minuscredit-Grenzen (vor Teil C umsetzen)
Anlass: Wunsch Matteo, 29.12.2026, mit dem Notenberechnungs-Muster der ZHAW für das Assessment WIN. Schnitt und Minuscredits der App stimmen mit dem Muster überein (vom Chat nachgerechnet).

**Notenpunkte**
- Notenpunkte = Note × ECTS. Auf «Noten» für die laufende Phase zeigen: erreicht und nötig, z. B. «276 von mind. 240». Nötig = 4 × ECTS der Module **mit Note** (bei 60 ECTS sind das die 240 aus § 13 lit. c). Dazu pro Modul in der Semester-Karte.
- Rechnen in `noten.js` in Hundertsteln wie bisher, Tests zuerst. Die Phasen bleiben getrennt.
- Weiterhin **keine** Aussage «bestanden»: Dafür gelten weitere Bedingungen (alle Module, keine Note 1, Dispensationen).
- Die Seite hat schon vier Kennzahlen. Im Plan zeigen, wo die Notenpunkte hinkommen, ohne dass es voll wirkt. US-32 («Summe gesamt») und D56 nachführen.

**Eigene Grenzen**
- Einstellungen, neue Karte «Noten»: höchstens erlaubte Minuscredits im Assessment und im Hauptstudium. Leer = Standard der ZHAW SML (12 und 18), als Platzhalter sichtbar. Erlaubt 0 bis 60, halbe Werte möglich. Speichern am Konto, eine Quelle für «Noten».
- Auf «Noten» ein Link «Grenze ändern». Im Demo-Konto gesperrt wie die übrigen Einstellungen.

**Nicht enthalten (D60):** Auswahl der Hochschule mit fertigem Regelwerk. Die Regeln unterscheiden sich im Aufbau, nicht nur in den Zahlen, und ändern sich: Die HSG senkt ihre Grenze im Assessmentjahr per 01.08.2026 von 12 auf 8 (https://www.unisg.ch/de/newsdetail/news/massnahmen-zur-stabilisierung-der-studierendenzahlen/), die ETH rechnet mit dem Schnitt ganzer Prüfungsblöcke (https://ethz.ch/de/studium/rechtliches-abschluesse.html). Falsche Regeln wären schlimmer als keine. Als Ausblick im README nennen; beide Seiten in `docs/sources.md`.

Das Excel-Muster kommt **nicht** ins Repository (ZHAW-Unterlage mit eingetragenen Noten). Tests mit erfundenen Noten.

## Auftrag
1. `git fetch`, Branch `feat/kalender-abo` von `origin/main`, nach dem Merge von 10o.
2. Plan im Plan-Modus, auf Freigabe warten. Tests zuerst.
3. Reihenfolge A, B, D, C, je ein eigener Commit, ein PR.
4. Browser: 390 und 1440 px, Tastatur, ohne JavaScript.
5. `/security-check` im Plan-Modus (Opus) für Teil C, dann `pr-reviewer`. Kein Merge ohne «merge #Nr».

## Akzeptanzkriterien
- [ ] Sidebar: immer genau ein Eintrag markiert, auch auf dem Handy
- [ ] Filter «Offen» zeigt dieselben Termine wie vorher, alte Adressen gehen weiterhin
- [ ] «Noten»: Knopf, Seitentitel und Texte sagen einheitlich «Frühere Semester»
- [ ] Notenpunkte: 60 ECTS mit Note ergeben «mind. 240»; Module ohne Note zählen nicht
- [ ] Eigene Grenze gilt sofort auf «Noten», leer ergibt wieder 12 und 18; ungültige Werte geben einen Fehler am Feld
- [ ] Die `.ics`-Datei lässt sich in Apple Kalender importieren: Titel, Ort, Tag und Uhrzeit stimmen, auch vor und nach der Zeitumstellung am 28.03.2027
- [ ] Alter Link nach «Erneuern», «Beenden» und nach dem Löschen des Kontos: 404
- [ ] Nur Termine des eigenen Kontos, keine Notizen und Noten in der Datei
- [ ] **Abo mit Apple Kalender auf der Live-App nach dem Merge** (Matteo). Auf der Deploy-Preview geht das nicht, weil Netlify sie nur angemeldet öffnet; dort nur die Datei prüfen
- [ ] Doku: README 4.1 nach Schema und 3.4, D60, US-27, Screenshots, KI-Log, `docs/ki-einsatz.md` §5, Implementierungsplan, `CLAUDE.md`

## Bekannte Grenze
Wie oft der Kalender neu lädt, bestimmt das Kalender-Programm, nicht StudyDesk. Eine Änderung kann darum verzögert erscheinen.

## Modell und Werkzeuge
- **Plan, Security-Check und Review:** Opus · **Umsetzung:** Sonnet (D29)

## Ergebnis & eigene Anpassungen
Umgesetzt am 29.12.2026 auf `feat/kalender-abo` (abgezweigt von `docs/status-10o`, damit #120 keinen eigenen Deploy braucht). Alle Teile A, B, D und C.

Von Matteo mit der Planfreigabe entschieden: Notenpunkte in der Karte «ECTS mit Note»; 23:59 im Abo ganztägig; kein Ende bei Terminen mit Uhrzeit; `<details>` statt Rückfrage; Schalter «Erledigte mitsenden» entfällt. Ergänzt: fester `DTSTAMP`, falls `updatedAt` fehlt; das Demo-Konto zeigt die Sperre bei den Grenzen wie bei den anderen Karten.

Nach dem Security-Check zusätzlich: Daten nur in den Jahren 2000–2099, `noindex` auf der Abo-Adresse, Token nicht mehr im User-Objekt, Hinweis bei «Passwort ändern».

Offen: Kriterien Apple-Kalender-Import und Abo auf der Live-App (Matteo).
