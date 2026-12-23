# 10h – Flexible Termine (Uhrzeit freiwillig, nur Monat) und aufgeräumter Import

**Datum:** 2026-12-23 · **Phase:** Prototype (Erweiterung) · **Issue:** #41 · **Vorgänger:** 10g Teil A (PR #96, muss gemergt sein) · **Entscheid:** D49 (ändert D46, ergänzt D48)

> Vor 10g Teil B ausführen: Teil B verwendet dieselben Terminfelder und dieselbe Vorschau.
> Zwei PRs: **Teil A Termine**, dann **Teil B Import-Oberfläche**. Im Repo-Ordner, nicht im Worktree.

## Anlass (Matteo, Test auf der Preview, 23.12.)
1. Die Uhrzeit soll nicht Pflicht sein.
2. Es soll reichen, nur den **Monat** anzugeben, wenn man das genaue Datum noch nicht kennt.
3. Der Import soll schöner und aufgeräumter sein und einen **Ladebalken** haben.
4. Prüfungen und Präsentationen sind keine «Abgaben»: Man soll klar zwischen den Typen wählen können. Entscheid: Oberbegriff **«Termine»**, dazu die freiwilligen Felder **Ort** und **Gewichtung**.

---

## Teil A – Flexible Termine (Branch `feat/termin-flexibel`)

**Uhrzeit freiwillig**
- Gilt für alle Typen, auch Prüfungen. D46 verhinderte ein stilles 23:59 bei Prüfungen; das bleibt so: Eine Prüfung ohne Uhrzeit wird mit `zeit: ''` gespeichert und zeigt den Zusatz «Uhrzeit offen», **nie** 23:59.
- Andere Typen ohne Uhrzeit: weiterhin 23:59 (US-09).
- `zeit: ''` gilt bis Tagesende als nicht überfällig. Achtung: `istUeberfaellig(datum, '')` ergibt heute am selben Tag `true`, der Standardwert greift nur bei `undefined`.

**Drei Arten von Termin**

| Art | `datum` | Anzeige |
|---|---|---|
| Genaues Datum | `2027-01-29` | 29.01.27 |
| Nur Monat | `2027-01` | Januar 2027 |
| Noch offen | `''` | Termin offen |

- Kein neues Feld, keine Migration. Eine Funktion `terminArt(datum)` in `datum.js` entscheidet, überall verwenden statt eigener Prüfungen.
- **Frist bei «Nur Monat» = letzter Tag des Monats** (`fristDatum`, Schaltjahr beachten). Überfällig erst, wenn der Monat vorbei ist. Sortierung nach dieser Frist, am selben Tag nach den genauen Terminen.
- Dashboard: «Nächste Abgaben» zeigt sie mit «im Januar» bzw. «diesen Monat» statt «in 39 Tagen». «Diese Woche» zählt sie **nicht**, sonst warnt die Belastung falsch. `naechste` pro Modul: «Januar 2027».
- `tageBis`, `formatiereDatum…`, `relativerTag` dürfen bei `YYYY-MM` nie `NaN` oder leeren Text liefern.

**Formular**
- Statt der Checkbox «Termin noch offen» eine Auswahl mit `SegmentAuswahl`: **Genaues Datum | Nur Monat | Noch offen** (Feld `terminArt`).
- «Nur Monat» zeigt zwei Dropdowns (Monat, Jahr). Kein `<input type="month">`: Safari und Firefox auf dem Desktop haben dafür keine Auswahl.
- Beim Umschalten bleibt Getipptes erhalten, gesendet wird nur die gewählte Art. Ohne JavaScript sind alle Felder sichtbar, der Server richtet sich nach `terminArt`. Die Fehlermeldung «entweder Datum oder Häkchen» aus D48 entfällt.
- Uhrzeit nur bei «Genaues Datum», Label «Uhrzeit (freiwillig)», kein Pflicht-Sternchen.

**Import**
- KI-Anweisung: Nennt das PDF nur den Monat, `datum` als `JJJJ-MM` zurückgeben. Wochen bleiben wie bisher (letzter Tag, unsicher). `bereinigeVorschlaege` akzeptiert beide Formate.
- Duplikate: gleicher Titel und gleicher Termin, eine Seite offen, **oder** eine Seite nur Monat und die andere ein Datum in diesem Monat.
- Grund «Uhrzeit fehlt» wird zum neutralen Hinweis «Uhrzeit offen» und blockiert nicht mehr.
- Nachmessen: 3DA, 3Pt und das fiktive Programm (dort einen Termin «im Mai 2027» ergänzen).

**Oberbegriff «Termine» (eigener Commit)**
- Sichtbare Texte: Menü «Termine», Knopf «+ Termin», Überschriften, Leerzustände, Toasts, Dashboard («Nächste Termine»), Seitentitel, Import-Meldungen («Termin von Hand erfassen»). «Abgabe» bleibt nur als **Typ**.
- **Nicht ändern:** Adressen (`/abgaben`), Dateinamen, Funktionen, Collection `deadlines`. So bleiben Links, Tests und die getesteten Stände gültig. In D49 begründen und in `CLAUDE.md` notieren.
- Zur Unterscheidung: «Termin» = Eintrag, «Datum» = wann. Die Auswahl der Terminart heisst darum «Wann?».
- Zuerst alle Fundstellen suchen (`grep -rn "Abgabe" src`) und im Plan auflisten, was sich ändert und was nicht.

**Typ deutlicher**
- Der Typ ist das erste Feld im Formular, als `SegmentAuswahl`: Abgabe · Prüfung · Präsentation · Übung. Auf 375 px zweizeilig statt gequetscht.
- In Liste, Kanban, Modul-Space und Dashboard Icon **und** Text (Lucide, Eintrag in `docs/sources.md`). Eine Zuordnung in `konstanten.js`, auch für den Kalender (10i).

**Neue freiwillige Felder (eigener Commit)**

| Feld | Regel | Anzeige |
|---|---|---|
| `ort` | Text, höchstens 100 Zeichen | bei allen Typen möglich, in Liste und Modul-Space klein unter dem Titel |
| `gewichtung` | leer oder ganze Zahl 0–100 | «60 %» im Modul-Space |

- `ABGABE_FELDER` in `db.js` und `pruefeAbgabe` erweitern; alte Einträge ohne die Felder bleiben gültig. Im Formular unter «Weitere Angaben» (`<details>`) zusammen mit Notiz, damit das Formular kurz bleibt; bei Fehlern oder Inhalt offen.
- Import: Die KI liefert beide Felder mit, leer wenn das PDF nichts nennt. Die Suche findet auch den Ort.

**Akzeptanzkriterien Teil A**
- [ ] Nirgends steht «Abgabe», wo alle Typen gemeint sind; `/abgaben` funktioniert unverändert
- [ ] Prüfung, Präsentation, Übung und Abgabe sind in jeder Ansicht an Icon und Text erkennbar
- [ ] Ort und Gewichtung speichern, ändern, leeren; 101 % und Text werden beim Feld abgelehnt
- [ ] Prüfung mit Datum, ohne Uhrzeit speicherbar; nirgends steht 23:59
- [ ] «Nur Monat» in Liste, Kanban, Modul-Space und Dashboard richtig; am 31. noch nicht überfällig, am 1. schon
- [ ] Vom Monat zum genauen Datum wechseln geht über «Bearbeiten»
- [ ] 3Pt lässt sich ohne Nacharbeit übernehmen
- [ ] Alte Einträge unverändert; Tests für Monatsende, Februar, Jahreswechsel, Sortierung, Duplikate

---

## Teil B – Import-Oberfläche (Branch `feat/import-design`)

> **Ersetzt durch [10j](10j_import-oberflaeche-und-details.md) Teil A** (23.12., D51).

**Ziel:** Weniger Text, klare Schritte, eine Liste statt vieler offener Formulare. Nur bestehende Design-Tokens, keine neue Bibliothek.

**Schritt 1, Hochladen**
- Schrittanzeige oben: 1 Hochladen · 2 Prüfen · 3 Fertig.
- Grosse Ablagefläche mit Icon, «PDF hierher ziehen oder auswählen», darunter «höchstens 4 MB». Nach der Wahl Dateiname, Grösse und «Andere Datei». Technisch bleibt es ein normales Dateifeld, mit Tastatur und ohne JavaScript bedienbar.
- Text auf einen Satz kürzen. Datenschutz-Hinweis bleibt sichtbar, klein unter dem Knopf. «Noch 19 von 20 Importen» klein daneben.

**Ladebalken**
- Ersetzt die Ablagefläche, sobald man «PDF lesen» klickt. Darüber der Dateiname, darunter «Claude liest das Semesterprogramm. Das dauert meist 5 bis 15 Sekunden.», nach 20 s «Dauert etwas länger als üblich …».
- **Ehrlich bleiben:** Der echte Fortschritt ist nicht bekannt. Der Balken nähert sich zeitgesteuert 90 % (schnell, dann langsamer) und bleibt dort, bis die Antwort da ist. **Keine Prozentzahl und keine erfundenen Zwischenschritte** anzeigen.
- `role="progressbar"` ohne `aria-valuenow`, Text in `role="status"`. Bei `prefers-reduced-motion` ruhiger Balken. Nach «Zurück» zurückgesetzt (`onpageshow`).
- Ohne JavaScript wie bisher.

**Schritt 2, Prüfen**
- Kopf: «3 Leistungen gefunden · 2 ausgewählt», dazu «Alle» und «Keine» als Textknöpfe. Die KI-Warnung als eine Zeile.
- Pro Eintrag **eine kompakte Zeile**: Häkchen, Titel, Typ, Termin, höchstens ein Badge. «Bearbeiten» klappt Felder, Hinweis und Fundstelle auf (`<details>`, damit es ohne JavaScript geht). Eingaben in zugeklappten Zeilen werden mitgeschickt.
- Drei Gruppen: **Bereit** · **Bitte prüfen** (unsicher, Uhrzeit oder Datum offen) · **Schon vorhanden oder vorbei** (zugeklappt). Leere Gruppen weglassen.
- Badge-Priorität: Schon vorhanden > Vorbei > Unsicher > Termin offen > Uhrzeit offen; der Rest steht aufgeklappt.
- Zeilen mit Fehler sind nach dem Absenden automatisch aufgeklappt, der Fokus springt zur ersten.
- Knopfleiste unten bleibt beim Scrollen sichtbar: «2 Einträge übernehmen», «Anderes PDF», «Abbrechen». Bei 0 ausgewählten ist der Hauptknopf gesperrt.
- Handy: Zeile bricht auf zwei Zeilen um, Treffflächen 44 px, kein waagrechtes Scrollen.

**Schritt 3:** wie bisher Weiterleitung ins Modul mit Toast.

**Wiederverwendbar bauen** für 10g Teil B: `PdfAblage.svelte`, `Ladebalken.svelte`, `ImportListe.svelte`.

**Akzeptanzkriterien Teil B**
- [ ] 13 Einträge (3PMo) auf dem Desktop ohne langes Scrollen überblickbar
- [ ] Ladebalken läuft flüssig, springt nicht zurück und zeigt keine erfundenen Angaben
- [ ] Alles mit Tastatur, Screenreader-Texten und ohne JavaScript bedienbar, 375 px geprüft
- [ ] Datei ziehen und auswählen; falscher Typ und zu gross melden sich sofort
- [ ] Vorher/Nachher-Screenshots (vorher: `2026-12-23_10g_01-vorschau-termin-offen.jpg`), nur mit dem fiktiven PDF

---

## Auftrag
Pro Teil: Plan im Plan-Modus und auf Freigabe warten, Tests zuerst, `pr-reviewer`, PR, kein Merge ohne «merge #Nr».

## Doku
README 3.4 und 4.1.3 (Vorher/Nachher), D49, Vermerk bei D46 und D48, Anforderungen US-09, `SCREENSHOTS.md`, KI-Log, `ki-einsatz.md` §5, Plan §7, `prompts/README.md`, `CLAUDE.md`. Im Rezept 10g Teil B die Verweise auf Checkbox und Uhrzeit-Pflicht anpassen.

## Modell und Werkzeuge
- **Plan und Review:** Opus · **Umsetzung:** Sonnet
- **Abweichungen:** Teil A: Plan **und** Umsetzung mit Sonnet 5.6, Plan im Chat mit Opus 5.6 gegengelesen; Review mit Opus

## Ergebnis & eigene Anpassungen
**Teil A (23.12.):** umgesetzt wie oben, mit diesen Ergänzungen von Matteo:
- Import-Zeilen ohne Datum starten mit «Noch offen», mit Monat bei «Nur Monat»; «Genaues Datum» ohne Datum ergibt einen Fehler beim Feld; Radio-Namen pro Zeile eindeutig.
- Nachmessung lokal statt durch Matteo ([Tabelle](../extensions/2026-12-23_pdf-import-messung.md)).
- Neue Screenshots nur für 10h; README 3.4 wird nach 10i gesammelt erneuert.
- Beim Prüfen gefunden und behoben: still vorgewähltes Jahr, Umbruch der Segmente auf dem Handy, Wochen-Regel der KI-Anweisung.
