# 10b – Suche, Typ-Filter, Sortierung und Status zurück (Erweiterung)

**Datum:** 2026-12-16 · **Phase:** Prototype (Erweiterungen) · **Issue:** US-13 laut Plan §7 (#29) – vor dem Start mit `gh issue view 29` prüfen; sonst Matteo fragen · dazu das Issue «Status auch zurückschalten können» (Label `usability`, von Matteo angelegt; Nummer mit `gh issue list --label usability` suchen – fehlt es, Matteo den `gh issue create`-Befehl geben)

> Rezept vom Chat (Claude Opus 5.5). Startet erst, wenn 10a (Kanban) gemergt ist. Übung 11 nennt «zusätzliche Filter» ausdrücklich als Erweiterung.
> **Nachtrag 16.12.:** Teil «Status zurück» aufgenommen – Matteo hat beim eigenen Test von 10a gefunden, dass man den Status nur vorwärts schalten kann. Er betrifft denselben `StatusButton`, darum im selben Paket und **zuerst**.

## Ziel
In der Abgabenliste und im Kanban schnell finden, was zählt (US-13, Persona Julian): **Suche** im Titel und in der Notiz, **Filter nach Typ** (Abgabe, Prüfung, Übung, Präsentation) und **Sortierung** nach Datum oder Priorität. Die Filter Status und Modul gibt es seit AP 6 (Mindestumfang, D39); 10b geht darüber hinaus.

**Zusätzlich (Teil A, zuerst):** Den Status nicht nur vorwärts, sondern auch **einen Schritt zurück** schalten können (z. B. «In Arbeit» → «Offen» nach einem Verklicken) – in Liste, Kanban und Modul-Space. Herkunft: eigener Test von Matteo am 16.12. (erster Befund mit «Bezug zur Evaluation»).

## Kontext (relevante Dateien)
- `src/lib/abgaben.js` (`filtereAbgaben`, `waehle…Filter`, `filterAdresse`, `zaehleEintraege`, `waehleAnsicht`/`gruppiereNachStatus` aus 10a), `src/lib/konstanten.js` (`TYPEN`, `PRIORITAETEN`), `src/routes/(app)/abgaben/+page.server.js` und `+page.svelte` (Filterzeile mit Button «Anzeigen»), `AbgabenTabelle.svelte`, `AbgabenKanban.svelte`, `StatusButton.svelte`
- Requirements US-13; Mockup M04 (Filterzeile); D39 (Filter per GET mit Button), D43 (Kanban)

## Vorentscheide (Chat, 16.12.)

**Teil A – Status zurück**
- Neben dem bestehenden Vorwärts-Button («In Arbeit ›») ein kleiner, sekundärer Button **«‹ Offen»** bzw. «‹ In Arbeit»: zeigt immer den Status, zu dem er führt. Bei Status **Offen** gibt es keinen Zurück-Button (kein Kreis rückwärts nach «Erledigt»).
- **Dieselbe Action** `?/status` mit zusätzlichem Feld `richtung=zurueck` (fehlt es oder ist es unbekannt → vorwärts wie bisher). Der Server rechnet den Zielstatus selbst: neue reine Funktion `vorherigerStatus(status)` in `abgaben.js` (Offen → bleibt Offen/keine Änderung). Der `von`-Schutz gegen Doppelklick gilt für beide Richtungen.
- Im `StatusButton.svelte` umsetzen, damit Liste, Kanban und Modul-Space es automatisch haben. Barrierefreiheit: `aria-label` wie beim Vorwärts-Button («Status von «X»: In Arbeit. Zurück zu Offen»). Auf dem Handy beide Buttons gross genug (mind. 44 px Höhe).
- Toast-Regel unverändert (`statusMeldung` gilt für jeden neuen Status).
- Doku: als Erweiterung zählt es nicht allein; es wird in README **3.4.1/3.4.2** und als **Verbesserung aus eigenem Test** festgehalten (Abschnitt «Abgeleitete Verbesserungen» in 3.5 vorbereiten oder Hinweis in D44), Issue schliessen.

**Teil B – Suche, Typ-Filter, Sortierung**
- **Alles per GET in der Adresse** wie bisher: `?q=…&typ=…&sort=…` zusätzlich zu `status`, `modul`, `ansicht`. Ein Formular, ein Button «Anzeigen» (kein Auto-Absenden, Lehre AP 5). Link «Filter zurücksetzen», sobald ein Filter vom Standard abweicht.
- **Suche:** Teilwort, ohne Gross-/Kleinschreibung, in Titel **und** Notiz; Leerzeichen am Rand weg; höchstens 100 Zeichen (länger wird gekürzt). Gesucht wird **im Code** (`filtereAbgaben`), nicht per Datenbank-Abfrage – gleiche Begründung wie beim Dashboard (wenige Dutzend Einträge, testbar, keine Regex-Injection in MongoDB). Keine Regex aus der Eingabe bauen; `includes` auf klein geschriebenem Text genügt.
- **Typ-Filter:** `<select>` «Alle Typen» + Werte aus `TYPEN`; nur bekannte Werte gelten (sonst «alle»), wie `waehleStatusFilter`.
- **Sortierung:** «Datum (früheste zuerst)» = Standard, «Priorität (hoch zuerst, dann Datum)», «Modul (Kürzel A–Z, dann Datum)». Nur bekannte Werte; Sortierung ist **stabil** und läuft nach dem Filtern. Im Kanban gilt die Sortierung innerhalb jeder Spalte.
- **Zähler** «7 von 12 Einträgen» berücksichtigt alle Filter inkl. Suche. Treffer ohne Ergebnis → bestehender Leer-Zustand «Keine Einträge für diesen Filter» mit «Filter zurücksetzen».
- **Status-Button / Rücksprung:** Alle Filter (inkl. `q`, `typ`, `sort`, `ansicht`) überleben den Statuswechsel: versteckte Felder im `StatusButton`, Werte in der Action wieder geprüft (Benutzereingabe!), `filterAdresse` baut die Adresse. Toast-Regel bleibt (nur wenn die Zeile aus dem Filter fällt – jetzt auch durch Suche/Typ möglich? Nein: Status ändert Suche/Typ nicht, Regel bleibt am Status-Filter).
- **Handy:** Filterzeile bricht um (Felder untereinander), Button gut erreichbar.
- **Kein** Speichern der Filter, keine Volltext-Suche in Modulen, kein Highlighting des Treffers (bei Zeit als Kann im Plan erwähnen).

## Auftrag
Branch `feat/suche-sortierung` von `main` (nach Merge von 10a). **Im Plan-Modus den bestehenden Plan für 10b um Teil A ergänzen** und zur Freigabe vorlegen. Nach Freigabe:

0. **Teil A zuerst:** `vorherigerStatus` mit Tests (Offen bleibt, In Arbeit → Offen, Erledigt → In Arbeit, unbekannt → Offen), Action `status` um `richtung` erweitern (unbekannte Werte → vorwärts), `StatusButton.svelte` mit Zurück-Button; im Browser in Liste, Kanban und Modul-Space prüfen (inkl. Doppelklick und Handy). Eigener Commit `feat: Status auch zurückschalten (#<Issue>)`. Screenshot `2026-12-1X_10b_status-zurueck.jpg` (Kanban-Karte «In Arbeit» mit beiden Buttons).
1. `abgaben.js`: `waehleTypFilter`, `waehleSortierung`, `normalisiereSuche`, `filtereAbgaben` um `suche` und `typ` erweitern, `sortiereAbgaben(zeilen, sort)`, `filterAdresse` um `q`, `typ`, `sort` – **zuerst Tests**: Gross-/Kleinschreibung, Umlaute («übung» findet «Übung»), Suche in der Notiz, leere Suche, 101 Zeichen, unbekannter Typ/Sort → Standard, Sortierung stabil, Priorität hoch→tief und bei Gleichstand nach Datum, Sonderzeichen in der Suche (`.*(`) ohne Fehler, Adresse mit Leerzeichen/Umlauten korrekt kodiert.
2. Filterzeile in `+page.svelte` erweitern (Suchfeld mit `<label>`, Typ, Sortierung), «Filter zurücksetzen»; im Kanban dieselbe Zeile ohne Status-Filter.
3. `load` und Action `status` übernehmen die neuen Parameter (geprüft); `StatusButton` trägt sie als versteckte Felder mit.
4. Im Browser prüfen (Desktop und 375 px): Suche nach Teilwort, nach Wort aus der Notiz, ohne Treffer; Typ-Filter; jede Sortierung in Liste und Kanban; Kombination Modul + Typ + Suche + Sortierung; Statuswechsel behält alle Filter; manipulierte Adresse (`?typ=xyz&sort=hack&q=<script>`) → Standardwerte bzw. harmlos angezeigter Text; Zurücksetzen.
5. Screenshots → `docs/04-prototype/screenshots/2026-12-1X_10b_*`: `suche-treffer`, `suche-keine-treffer`, `sortierung-prioritaet`, `filter-kombiniert-kanban`, `filter-handy`.
6. Doku: README **Kap. 4.1.2 nach Schema** mit `/erweiterung` (Bezug zur Evaluation: «Nein, aus US-13; wird im Usability-Test mitgeprüft»), README 3.4.2, Entscheid **D44** (Suche im Code statt in der DB, Felder, Sortieroptionen), Plan §7/§11, `docs/SCREENSHOTS.md`, `docs/ki-einsatz.md` §5, `docs/ai-log.md`, `CLAUDE.md` Status.
7. **Vier Verständnisfragen** (eine davon zu Teil A: warum der Server den Zielstatus selbst rechnet und `richtung` nur «zurueck» oder vorwärts kennt) mit Antwort und Codestelle in `docs/04-prototype/verstaendnisfragen.md` (Abschnitt «10b – Suche, Typ-Filter, Sortierung», Checkboxen) und kurz in der Schlussantwort. Mindestens eine Frage zur Sicherheit (warum keine Regex aus der Eingabe, warum Svelte `<script>` im Suchtext nicht ausführt).

## Modell und Werkzeuge
- **Plan:** Opus 5.5 im Plan-Modus · **Umsetzung:** Sonnet 5.5 (Modell **und** Modus umstellen) · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen** mit Grund hier notieren: _keine_
- **Commands/Skills:** `/erweiterung`, `/doku-check`, `/session-end`, Browser-Pane

## Akzeptanzkriterien
- [ ] Status einen Schritt zurück schalten in Liste, Kanban und Modul-Space; bei «Offen» kein Zurück-Button; Doppelklick ohne Wirkung; `richtung` manipuliert → vorwärts; Issue geschlossen
- [ ] Suche (Titel + Notiz, ohne Gross-/Kleinschreibung), Typ-Filter, drei Sortierungen; alles per GET, ohne JavaScript bedienbar
- [ ] Gilt in Liste und Kanban; Zähler und Leer-Zustand stimmen; «Filter zurücksetzen»
- [ ] Statuswechsel behält alle Filter; ungültige Parameter → Standardwerte; Suchtext wird nie als HTML/Regex ausgeführt
- [ ] Neue Funktionen mit Vitest getestet (inkl. Grenzfälle oben); alle Tests, Prettier, Build grün
- [ ] 375 px und Tastatur bedienbar
- [ ] README 4.1.2 exakt nach Schema mit Screenshots und Codestellen; D44; Doku nachgeführt
- [ ] Vier Verständnisfragen in `verstaendnisfragen.md`
- [ ] `pr-reviewer` ohne offene Muss-Punkte, Bericht in `docs/extensions/`
- [ ] PR offen, Checks grün – **kein Merge** ohne «merge #Nr» von Matteo

## Ergebnis & eigene Anpassungen
- **Issues:** #29 (Suche, Typ, Sortierung) und #74 «Status auch zurückschalten können» (Label `usability`, von Matteo aus dem Test von 10a). PR mit `Closes #29` und `Closes #74`.
- **Plan (16.12., Opus im Plan-Modus):** ein Plan mit Teil A zuerst, Teil B danach. Entscheide von Matteo: PR #75 (nur Doku) wird vor dem Branch gemergt, Umsetzung mit Sonnet 5.5 (Modell und Modus umgestellt, D29 eingehalten).
- **Teil A umgesetzt (eigener Commit):** `vorherigerStatus`, `zielStatus`, `vorherigerLabel` mit 7 Tests; Action `status` mit `richtung`; Zurück-Knopf als zweites Formular im `StatusButton` (Liste, Kanban, Modul-Space), bei «Offen» keiner; auf dem Handy 44 px.
- **Teil B umgesetzt:** `normalisiereSuche`, `waehleTypFilter`, `waehleSortierung`, `sortiereAbgaben`, `filterAktiv`; `filtereAbgaben` mit Typ und Suche; `filterParameter`/`leseFilter` mit `q`, `typ`, `sort`; `statusMeldung` gibt nur Status und Modul weiter; Filterzeile mit Suche, Typ, Sortieren und «Filter zurücksetzen»; 39 Tests (287 total).
- **Abweichungen vom Rezept:** keine Funktionsänderung. Zusätzlich: Die Knöpfe im `StatusButton` dürfen umbrechen (Fund im Browser-Test: Tabelle scrollte bei 1024 px seitlich); der Umschalter Liste/Kanban behält Suche, Typ und Sortierung.
- **Im Browser geprüft:** alle Punkte aus Schritt 4 und Teil A (siehe README 4.1.2 und 3.5), dazu Formular mit Enter, 1024 px und 375 px.
- **Bekannte Grenze:** Beim Absenden des GET-Formulars stehen auch Standardwerte in der Adresse (`?q=…&modul=alle&status=aktiv&typ=alle&sort=datum`); sie wird beim Klick auf die Links wieder kurz. Auf dem Handy nimmt die Filterzeile mit fünf Feldern viel Platz ein (Idee: einklappen).
- **Modell:** Plan Opus 5.5, Umsetzung Sonnet 5.5, Review `pr-reviewer` (Opus).
