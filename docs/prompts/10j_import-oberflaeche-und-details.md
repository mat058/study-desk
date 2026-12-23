# 10j – Import-Oberfläche, einfache Felder, Status und Kanban, Termin-Details

**Datum:** 2026-12-23 · **Phase:** Prototype (Erweiterung) · **Issue:** #41 · **Vorgänger:** 10h Teil A (PR #97, muss gemergt sein)

> **Ersetzt 10h Teil B.** Drei PRs. Reihenfolge: **A und B parallel → C und 10g Teil B parallel → 10i Kalender** (nur falls bis ca. 30.12. alles gemergt ist). Entscheide: A = D51, B = D52, C = D53 (D50 ist für 10i reserviert).

## Parallel arbeiten
| | Teil A | Teil B |
|---|---|---|
| Ort | Repo-Ordner (braucht `testdaten/`) | Worktree |
| Dev-Server | `localhost:5173` | `127.0.0.1:5174` (anderer Host, sonst teilen sich beide das Login-Cookie) |
| Gehört nur dieser Session | `import.js`, `ki-import.js`, Import-Seite, `ImportZeile`, `TerminFelder`, `AbgabeFormular`, `validierung.js` | `konstanten.js`, `StatusButton`, `AbgabenKanban`, `AbgabenTabelle`, `Termin.svelte`, `abgaben.js`, `dashboard.js` |

- Braucht eine Session doch eine Datei der anderen: melden, nicht einfach ändern.
- **Teil A wird zuerst gemergt.** Teil B holt danach `main`, ergänzt dann seinen Import-Anteil und seine Doku. Gemeinsame Doku-Dateien ändert B erst nach dem Merge von A.
- Eigenes Test-Konto pro Session, gleiche Datenbank. `.env` kopiert nur Matteo in den Worktree.

## Anlass (Matteo, Test von PR #97, 23.12.)
Upload-Fenster unschön und ohne Ladebalken; langer Text und Fundstelle stören; Datum und Uhrzeit sollen nie Pflicht sein; Ort und Bewertung nicht verstecken; Hinweise im Modul sehen und ergänzen; Status nicht mehr durchklicken; Karten im Kanban ziehen; neuer Typ «Präsenzpflicht»; Zahnrad statt «Bearbeiten».

---

## Teil A – Import und Felder (`feat/import-oberflaeche`)

**Termin**
- Auswahl nur **Datum | Nur Monat**. Beides leer = `datum: ''` = «Termin offen», ohne Fehler. Nur Monat oder nur Jahr gewählt bleibt ein Fehler, ebenso ein ungültiges Datum. Hebt «Genaues Datum leer = Fehler» aus 10h auf.
- Uhrzeit leer erlaubt. Speicherregel aus D49 bleibt, aber 23:59 nie ins Feld vorschreiben.
- Sternchen nur bei Titel und Modul, den Zusatz «(freiwillig)» streichen.

**Bewertung**

| Feld | Werte | Regel |
|---|---|---|
| `bewertung` | `''`, `note`, `passfail` | freiwillig |
| `gewichtung` | leer oder 0–100 | nur bei `note` |
| `note` | leer oder 1.0–6.0, höchstens zwei Nachkommastellen, Komma und Punkt | nur bei `note` und gesetzter Gewichtung |
| `bestanden` | leer, `ja`, `nein` | nur bei `passfail` |

- Notenfeld gesperrt ohne Gewichtung («Zuerst Gewichtung eingeben»); der Server prüft dasselbe. Unpassende Werte werden beim Speichern geleert. Alte Einträge mit Gewichtung gelten als `note`.
- Eine Prüffunktion `pruefeBewertung` in `validierung.js`, auch für Teil C.
- Ort und Bewertung offen sichtbar, kein `<details>`. Note und Bestanden nicht im Import. Kein Notenschnitt.

**KI:** `fundstelle` entfernen, `bewertung` ergänzen, `hinweis` neu **speichern** (höchstens 300 Zeichen; ging bisher verloren). Nachmessen: 3DA, 3ITPM, fiktives Programm.

**Oberfläche** (Entwurf im Chat, 23.12.)
- Hochladen: grosse Ablagefläche, Ziehen oder «Datei auswählen». Nach der Wahl startet das Lesen sofort (ohne JavaScript mit Knopf). Eine kleine Zeile: «Wird zur Erkennung an Claude gesendet, nicht gespeichert · noch 17 Importe».
- Ladebalken mit Dateiname und «Termine werden gesucht …»: zeitgesteuert bis 90 %, bleibt dort bis zur Antwort. Keine Prozentzahl, keine erfundenen Schritte. Nach 20 s «Dauert etwas länger …». `role="progressbar"` ohne `aria-valuenow`, `prefers-reduced-motion`, `onpageshow` setzt zurück.
- Prüfen: «3 Termine gefunden», kein Einleitungstext. Kompakte Zeile pro Termin, Klick klappt die Felder auf, Hinweis darin. Fehlerzeilen offen mit Fokus. Unten «3 übernehmen», «Anderes PDF», «Abbrechen», «Alle/Keine».
- Bausteine `PdfAblage`, `Ladebalken`, `ImportListe` für 10g Teil B.

**Duplikate:** Stufe «Vielleicht schon vorhanden»: gleicher Typ und gleiches Datum, oder gleicher Typ und eine Seite ohne genaues Datum. Abgewählt, nennt den ähnlichen Termin. Nur gegenüber gespeicherten Terminen.

**Akzeptanzkriterien A**
- [ ] Datum und Uhrzeit leer lassen geht überall ohne Meldung
- [ ] Note ohne Gewichtung lehnt auch der Server ab
- [ ] Hinweis steht nach dem Übernehmen beim Termin
- [ ] Ladebalken läuft ruhig, springt nie zurück
- [ ] Zweiter Import von 3DA wählt nichts Doppeltes vor; erster Import von 3PMo und 3Pt wählt nichts fälschlich ab
- [ ] Ohne JavaScript, Tastatur, 375 px

---

## Teil B – Status, Präsenzpflicht, Kanban, Zahnrad (`feat/status-und-kanban`)

**Typen**
- Neuer Typ `praesenz`, Label «Präsenzpflicht», eigenes Lucide-Icon (Quelle eintragen), keine Bewertung.
- **Ereignisse** (Prüfung, Präsentation, Präsenzpflicht) und **Aufgaben** (Abgabe, Übung) unterscheiden: eine Funktion `istEreignis(typ)`.

**Status**
- Ereignisse: nur Offen und Erledigt. Aufgaben: Offen, In Arbeit, Erledigt. Der Server prüft das; «In Arbeit» bei einem gespeicherten Ereignis gilt als Offen, auch nach einem Typwechsel.
- Statt Durchklicken: Klick auf den Status öffnet eine kleine Auswahl mit allen erlaubten Werten. Ohne JavaScript ein Auswahlfeld mit Knopf. Action bekommt den Zielstatus und prüft ihn gegen die erlaubten Werte (ändert D44).
- Vergangene Ereignisse zeigen neutral **«Vorbei»** statt «Überfällig», zählen nicht als überfällig und nicht als kommend, aber zu «Offen», bis man sie erledigt.

**Kanban**
- Karten mit der Maus zwischen Spalten ziehen (ändert D18). Ohne Bibliothek. Karte wandert sofort, bei einem Fehler zurück mit Meldung. Nicht erlaubte Spalten sind beim Ziehen grau.
- Handy und Tastatur: über die Statusauswahl, das Ziehen ist nur ein Zusatz.

**Zahnrad** statt des Worts «Bearbeiten» in Liste, Kanban und Modul-Space, mit `aria-label` «Prüfung X bearbeiten», 44 px Trefffläche.

**Import-Anteil (erst nach dem Merge von A):** Die KI erkennt Präsenzpflicht, wenn das PDF sie ausdrücklich nennt (3Pt Wochen 8 und 14, 3ITPM Woche 14). Steht sie bei einer Prüfung oder Übung, kommt sie als Hinweis, kein doppelter Eintrag. Nachmessen.

**Akzeptanzkriterien B**
- [ ] Prüfung lässt sich weder per Auswahl, Ziehen noch manipulierter Anfrage auf «In Arbeit» setzen
- [ ] Jeder Status mit zwei Klicks erreichbar
- [ ] Ziehen speichert, Neuladen zeigt dasselbe; Filter bleiben
- [ ] Geschriebene Prüfung von gestern ist nirgends «überfällig»
- [ ] Alles ohne Maus bedienbar, 375 px

---

## Teil C – Termin-Details im Modul (`feat/termin-details`, nach A und B)
- Klick auf einen Termin klappt darunter die Details auf (`?termin=<id>`, geht ohne JavaScript).
- Anzeigen: Hinweis aus dem PDF, Ort. Direkt ändern: Bewertung, Gewichtung, Note bzw. Bestanden, eigene Notiz.
- Action `?/angaben` schreibt **nur** diese Felder. Hinweis und eigene Notiz bleiben getrennt.
- In der Zeile Gewichtung und Note («60 % · 5.5»). Zahnrad führt zum ganzen Formular.

**Akzeptanzkriterien C**
- [ ] Note eintragen in höchstens drei Klicks ab Modul-Space
- [ ] Titel, Datum und Status über `?/angaben` nicht änderbar
- [ ] Fehler beim Feld, Details bleiben offen; 375 px und Tastatur

---

## Auftrag
Pro Teil: Plan im Plan-Modus und auf Freigabe warten, Tests zuerst, `pr-reviewer`, PR, kein Merge ohne «merge #Nr».

## Doku
README 4.1.1 (Kanban) und 4.1.3, Entscheide mit Vermerken bei D18, D44, D48, D49, US-09 und US-12, Datenmodell, Messung, Screenshots, KI-Log, `ki-einsatz.md` §5, Plan §7, `CLAUDE.md`. In 10h bei Teil B «ersetzt durch 10j» vermerken, 10g Teil B an `bewertung` angleichen.

## Modell und Werkzeuge
- **Plan und Review:** Opus · **Umsetzung:** Sonnet

## Ergebnis & eigene Anpassungen
**Teil A (23.12.):** umgesetzt wie oben. Abweichungen und Ergänzungen:
- Duplikate eins zu eins statt «jeder gegen jeden»; «Alle» lässt auch «Vielleicht schon vorhanden» aus.
- Ein halb getipptes Datum hält das Formular an (nur mit JavaScript erkennbar).
- «Abbrechen» steht als Textlink links unten; das Feld «Typ» bleibt in der aufgeklappten Zeile.
- Die KI-Anweisung bekam zusätzlich einen Satz zu freiwilligen Leistungen: Beim Nachmessen fehlte beim fiktiven Programm eine davon in zwei von zwei Läufen.
- Plan: Opus (Plan-Modus) · Umsetzung: Sonnet 5.6.
- Auf der Preview von PR #100 von Matteo getestet (23.12.): Ziehen aus dem Finder, Import von 3DA, Hinweis und Termin ohne Datum OK; Dauer nicht notiert.

**Teil C (23.12.):** umgesetzt wie oben. Abweichungen und Ergänzungen:
- Die Notiz steht bei offenen Details nur dort, sonst wie bisher unter dem Titel; der Ort ebenso.
- «Drei Klicks» gilt, wenn die Gewichtung schon steht; sonst fünf (D53).
- Das Notizfeld ist jetzt die Komponente `TextFeld`, auch im Termin-Formular.
- SvelteKit 3 ersetzt `data-sveltekit-noscroll`/`keepfocus` durch `data-sveltekit-reset="false"` (im Browsertest gefunden).
- Plan: Opus (Plan-Modus) · Umsetzung: Sonnet 5.6.
- Auf der Preview von PR #102 von Matteo getestet (23.12.): Details aufklappen, Gewichtung und Note speichern, Notiz und Handyansicht OK.

**Teil B (23.12.):** umgesetzt wie oben. Abweichungen und Ergänzungen:
- Statusauswahl als natives `popover`-Menü auch ohne JavaScript, statt Menü und zusätzlichem Auswahlfeld.
- Titel im Kanban ist kein Link mehr (das Zahnrad übernimmt); mit Maus sind die Spalten gleich hoch.
- `.claude/**` ist aus den Vitest-Tests ausgeschlossen, `zeitNachTypwechsel` entfernt.
- Plan: Opus (Plan-Modus) · Umsetzung: Sonnet 5.6.
