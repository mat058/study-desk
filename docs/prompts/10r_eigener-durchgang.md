# 10r – Punkte aus Matteos eigenem Durchgang

**Datum:** 2026-12-30 · **Phase:** Validate · **Issue:** neu anlegen («Eigener Durchgang vor dem Usability-Test»), dazu #14, #43

## Ziel
Alles, was Matteo beim Durchklicken der Live-App (30.12., von Registrieren bis Noten) gestört hat, ist behoben, bevor die Version für den Usability-Test vom 3. Januar 2027 neu eingefroren wird. Das hebt den Funktionsstopp aus D61 einmalig auf (Entscheid Matteo).

## Kontext
- Branch `feat/eigener-durchgang` von `docs/status-10q` abzweigen: So kommt PR #126 mit (spart einen Netlify-Deploy). In #126 vermerken, nicht einzeln mergen.
- **Schon geändert, uncommittet im Hauptordner, gehört in den ersten Commit:** scharfes Login-Bild (`src/lib/assets/login-hintergrund.webp`, `(auth)/+layout.svelte`, `docs/sources.md`), Ausblick «Passwort vergessen» (README 4.1.6), dieses Rezept, Mockup-Bilder M22, Rezept `10s_lernzeit.md` (eigener PR danach). Die alte `login-hintergrund.jpg` dabei löschen. `coaching/` und `Claude outputs/` nicht anfassen.
- Grundsatz bleibt: Alles geht auch ohne JavaScript, 390 px und Tastatur.

## Auftrag (Tests zuerst, je Teil ein Commit)

**A – Kleine Korrekturen**
1. **«Uhrzeit offen» weg**, überall (Liste, Kanban, Modul, Kalender-Fenster, Import-Vorschau samt Grund). Ohne Uhrzeit steht nur das Datum.
2. **Kalender ohne Termine:** kein Hinweistext mehr, weder mit noch ohne Filter. Für Screenreader darf er bleiben (`nur-screenreader`).
3. **Noten:** Unterzeile «Schnitt nach ECTS …», Link «Grenze ändern» und Hinweis «Ob Assessment oder Studium bestanden …» entfernen.
4. **Assessment-Ende:** Auf «Noten» nur fragen, solange `assessmentBis` leer ist. Danach nur noch in den Einstellungen, Karte «Noten»; dort steht es immer. Eine Action und eine Validierung, nicht zwei Kopien. Demo-Sperre wie bei den Grenzen.
5. **Dashboard «Nächste Termine»:** alle Termine der nächsten 14 Tage statt höchstens fünf (heute zählt mit). Leerer Zustand: «Keine Termine in den nächsten 2 Wochen.»

**B – Modul-Formular und Import**
6. **Leistungsnachweise:** keine leere Gruppe mehr am Schluss, sobald es mindestens einen gibt. Hinzufügen über «+ Weiterer Leistungsnachweis». Ohne JavaScript muss Hinzufügen weiterhin gehen, z. B. mit einer leeren Gruppe in `<noscript>`.
7. **Reihenfolge:** … Farbe, Sprache, Präsenzpflicht, Leistungsnachweise, Eigene Notizen, gefundene Termine.
8. **Freiwilliges Feld «E-Mail»** bei den Dozierenden. Nie aus dem PDF (steht dort nicht). Im Modul als `mailto:`-Link. Validierung und `db.js` anpassen; alte Module ohne Feld müssen gehen.
9. **Import: alle Termine sind angehakt**, auch vergangene. Ausnahme: Was es im Modul schon (vielleicht) gibt oder was in der Liste doppelt steht, bleibt abgewählt, sonst entstehen Duplikate. `haekchenNachFrist` danach auf Bedarf prüfen.

**C – Modul: Leistungsnachweise und Termine nicht mehr doppelt**
10. Im Modul gibt es nur noch den Block «Termine». Gewicht, Form und Dauer stehen in den aufgeklappten Details. Die Tabelle «Leistungsnachweise» in `ModulInfos.svelte` fällt weg, Sprache, Präsenzpflicht und Notizen bleiben. **Kein Umbau der Datenbank.**
    Achtung: Ein Leistungsnachweis ist nicht mit einem Termin verknüpft. Hat er keinen passenden Termin (z. B. Modulendprüfung ohne Datum), darf er nicht verschwinden: als Zeile am Ende desselben Blocks mit «+ Termin». Die Regel für «passend» im Plan vorschlagen, bevor du sie baust; im Zweifel nicht zuordnen.

**D – Termine und Kalender**
11. **Filter wirken sofort** nach der Auswahl, ohne «Anzeigen» (mit `goto`, Fokus und Scrollposition behalten; Suche mit kurzer Verzögerung). «Anzeigen» nur noch ohne JavaScript. Auf dem Handy bleibt der Filterbereich dabei offen (heute klappt er nach dem Laden zu).
12. **«Filter zurücksetzen»** hat einen festen Platz und verschiebt die Leiste nicht.
13. **Sortieren mit Pfeilen** in den Spaltenköpfen Datum, Priorität und Modul, auf- und absteigend, als Links mit `aria-sort`. Das Auswahlfeld fällt in der Tabelle weg; im Kanban und unter 768 px bleibt es (dort gibt es keine Spaltenköpfe). «Ohne Datum» steht in beiden Richtungen am Schluss.
14. **«Ohne Datum» im Kalender:** aufklappbarer Block mit Anzahl («Ohne Datum · 3»), darin eine Zeile pro Termin und rechts ein Datumsfeld, das direkt speichert. Danach bleibt man im selben Monat mit denselben Filtern. Nur eigene Termine, Prüfung wie im Termin-Formular.
15. **Knopf «Kalender abonnieren»** neben «+ Termin» im Kalender, öffnet ein Fenster mit demselben Inhalt wie die Karte in den Einstellungen (eine gemeinsame Komponente). Ohne JavaScript führt er zu `/einstellungen#kalender-abo`.

**E – Präsenzpflicht im Kalender**
16. **Ursache:** In den echten Semesterprogrammen steht «Präsenzpflicht» nur bei einzelnen Wochen (3Pt: Woche 8 und 14, 3ITPM: Woche 14), meist neben einer Übung. Die Regel in `ki-import.js` macht daraus nur einen Hinweis, keinen Termin.
    - Neue Regel: Steht «Präsenzpflicht» ausdrücklich bei einer Woche, gibt es **zusätzlich** einen Eintrag vom Typ `praesenz`, auch neben einer Übung oder Prüfung. Nie für alle Lektionen, nie daraus geschlossen.
    - Die Dokumente nennen nur die Woche. Der letzte Tag der Woche (Sonntag) wäre für Unterricht falsch. Darum in der Vorschau einmal «Wochentag des Unterrichts» wählen, gleiche Mechanik wie die gemeinsame Frist der Übungen (10l). Vorauswahl: keiner. Ohne Auswahl wird der Termin ohne Datum gespeichert.
    - `praesenz` erscheint **nur im Kalender** (und im Kalender-Abo), nicht in Liste, Kanban, Dashboard, Modul-Zählern und «überfällig». Eine Regel an einer Stelle, nicht in jeder Ansicht. Im Modul bleibt der Text unter «Infos zum Modul».

**F – Module nach Semester**
17. **Kein eigenes Archiv** (Entscheid Matteo: Der Semesterfilter unter «Module» erfüllt den Zweck). Stattdessen:
    - Ohne Auswahl zeigt «Module» immer das **neuste** Semester mit Modulen (Entscheid Matteo). Das macht `waehleSemester` schon so, nichts ändern.
    - «Alle» zeigt die Module **nach Semester gruppiert**, neustes zuerst: je Semester eine Überschrift mit Anzahl Module und ECTS, darunter die Karten. Das Semester steht dann nicht mehr auf jeder Karte.
    - Module, bei denen nur die Note nachgetragen ist (`nurNote`), stehen weiterhin nur auf «Noten».
    - Gruppieren als reine Funktion in `module.js` mit Tests (FS/HS richtig geordnet). Das Feld `archived` bleibt ungenutzt.

**G – Landingpage (zuletzt, eigener Commit)**
18. Entwurf: Figma [M22](https://www.figma.com/design/XofFCUkretdp9KRkDgiZRn?node-id=52-406) und `docs/03-decide/mockup/2026-12-30_m22-landingpage.png` / `…_handy.png`. Das Foto ist `login-hintergrund.webp`, **klar, ohne Milchschicht** (ausprobiert und von Matteo verworfen). Auf dem Handy `background-position: 20% center`, damit der Text im Nebel steht.
    - Route `/willkommen`, öffentlich. Wer nicht angemeldet `/` aufruft, kommt dorthin; alle anderen geschützten Seiten führen weiter zu `/login`. Nach Abmelden und Konto löschen weiterhin `/login` (dort steht die Meldung). Angemeldete kommen von `/willkommen` auf `/`.
    - Das Bild «PDF wird Kalender» in HTML und CSS bauen, für Screenreader als ein Bild mit Beschreibung. Keine Beispielmodule, nichts Persönliches.
    - Nur wenn am Schluss Zeit bleibt: Die Zeilen im PDF leuchten nacheinander auf, und im Kalender erscheint der passende Tag; einmal, nicht endlos, aus bei `prefers-reduced-motion`.

**Nicht umsetzen:** «Passwort vergessen» (kein Mailversand, Ausblick README 4.1.6). Übungen als eigene Gruppe im Modul und das Kanban bleiben, wie sie sind.

## Dokumentation
- D63 (D62 ist für die getestete Version reserviert): eigener Durchgang, Aufhebung des Funktionsstopps, verworfene Varianten (Milchschicht, Terminliste auf der Landingpage, Präsenz für jede Lektion).
- README 3.4, 3.5 und die betroffenen Teile von Kap. 4; Kalender-Abo auf der Live-App von Matteo am 30.12. mit Apple Kalender getestet (4.1.7, #43). Landingpage als Erweiterung nach Schema Kap. 4.1. US-07 (archivieren) bewusst weggelassen, US-08 (frühere Semester ansehen) über Filter und Gruppen erfüllt: in Requirements und Implementierungsplan nachführen, Sidebar-Hinweis auf ein Archiv im README anpassen. KI-Log, `ki-einsatz.md`, `SCREENSHOTS.md`, `prompts/README.md`.
- **Testplan und Testaufgaben vom 29.12. gegen die neue Oberfläche prüfen** (Filter, Sortieren, Import-Häkchen, Startseite). PDFs neu erzeugen, falls sich ein Text ändert.
- `scripts/pruefe-db.js` ergänzen, falls `db.js` neue Funktionen bekommt; ausführen tut es Matteo.

## Danach
Nach dem Merge und Matteos Kontrolle auf der Preview: Tag und Branch für den Usability-Test auf den neuen Stand setzen (Rezept 11, angepasst: Branch-Deploy im bestehenden Netlify-Projekt, erst am 2. Januar).

## Modell und Werkzeuge
- **Plan:** Opus (Plan-Modus, `opusplan`) · **Umsetzung:** Sonnet · **Review:** Subagent `pr-reviewer` (Opus) · `/security-check` für D14, E16 und G18
- **Abweichungen:** Teil G: Plan mit Sonnet statt Opus; Foto oben ausgerichtet (`center top`, Handy `20% top`) statt `20% center`, damit der Text lesbar bleibt

## Akzeptanzkriterien
- [ ] Alle Punkte 1–18 im Browser geprüft, 390 px und 1440 px, Tastatur und ohne JavaScript
- [ ] Import von 3Pt: Präsenztermine in Woche 8 und 14, sichtbar nur im Kalender
- [ ] Kein Leistungsnachweis verschwindet aus dem Modul
- [ ] «Module» öffnet mit dem neusten Semester; «Alle» zeigt Gruppen pro Semester, neustes zuerst, ohne nur nachgetragene Noten
- [ ] Zweimal dasselbe PDF importieren legt nichts doppelt an
- [ ] Tests, Lint und Build grün; ein PR, kein Merge ohne «merge #Nr»

## Ergebnis & eigene Anpassungen
Teil A bis F am 30.12.2026 umgesetzt (#127, Teil G separat).

- Zuordnung: Ein identischer Name zählt auch bei anderem Typ (im Plan so freigegeben).
- «+ Termin» bei einem Nachweis füllt auch den Typ vor, wenn der Name ihn verrät.
- Testplan und Testaufgaben vom 29.12. gegen die neue Oberfläche geprüft: kein Text betroffen, PDFs unverändert.
- Offen bei Matteo: Preview-Test, `pruefe-db.js`.
- Teil G am 30.12.2026 umgesetzt (#130, D65): «Semesterprogramm» statt «Semesterplan», nicht in der getesteten Version, Plan mit Sonnet statt Opus.
