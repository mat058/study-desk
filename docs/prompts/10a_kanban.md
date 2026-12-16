# 10a – Kanban-Ansicht der Abgaben (Erweiterung)

**Datum:** 2026-12-16 · **Phase:** Prototype (Erweiterungen) · **Issue:** Kanban laut Plan §7 (#31) – vor dem Start mit `gh issue view 31` prüfen; passt es nicht, Matteo das richtige Issue nennen lassen oder einen `gh issue create`-Befehl für ihn vorschlagen (Issues legt Matteo selbst an)

> Rezept vom Chat (Claude Opus 5.5). Erste Software-Erweiterung nach dem Mindestumfang (Fahrplan D27, Prio 6). Übung 11 nennt «alternative Ansichten» ausdrücklich als Erweiterung.

## Ziel
Die Abgaben lassen sich zusätzlich zur Liste als **Kanban** mit drei Spalten (Offen · In Arbeit · Erledigt) anzeigen. So sieht man den Stand eines Semesters auf einen Blick (Persona Leonie: «Was ist jetzt dran?»). Entschieden in D16–D18 (Liste + Kanban mit Umschalter, Statuswechsel per Button statt Drag & Drop), Mockup **M05**.

## Kontext (relevante Dateien)
- Mockup: `docs/03-decide/mockup/2026-11-24_m05-abgaben-kanban.png` (ansehen!), `…m04-abgaben-liste.png`; Mockup-Review `docs/03-decide/mockup-review/README.md` (M05)
- Code: `src/routes/(app)/abgaben/+page.server.js` (load, Action `status`), `+page.svelte`, `src/lib/abgaben.js` (`filtereAbgaben`, `filterAdresse`, `ruecksprungZiel`, `bereiteZeileAuf`, `naechsterStatus`, `statusMeldung`), `src/lib/components/AbgabenTabelle.svelte` (Status-Formular mit `von`, `filterStatus`, `filterModul`, `zurueck`), `Badge.svelte`, `SegmentAuswahl.svelte`, `LeerZustand.svelte`
- Entscheide: D16–D18, D39 (Abgaben, Status-Button, Filter per GET), D41 (Rücksprung)
- Doku-Schema Erweiterung: README Kap. 4.1, Command `/erweiterung`

## Vorentscheide (Chat, 16.12.)
- **Umschalter** oben rechts auf `/abgaben`: «Liste | Kanban» als zwei Links (sichtbar aktiver Zustand, `aria-current`). Die Ansicht steht in der Adresse `?ansicht=kanban` (Standard: Liste, Parameter weglassen). Funktioniert ohne JavaScript, Link teilbar, «Zurück» im Browser funktioniert – gleiches Prinzip wie die Filter (D39). Kein Speichern der Wahl (Cookie/DB) – bewusst einfach.
- **Spalten:** Offen · In Arbeit · Erledigt, je mit Zähler im Kopf («In Arbeit · 3»). Innerhalb der Spalte sortiert wie die Liste (Datum/Zeit aufsteigend). Leere Spalte zeigt «Keine Einträge».
- **Filter im Kanban:** Der **Modul-Filter** gilt weiter. Der **Status-Filter wird im Kanban ausgeblendet** (die Spalten *sind* der Status); intern im Kanban immer `status = 'alle'`. Erledigt-Spalte zeigt alle erledigten (keine Begrenzung; falls es im Browser zu lang wirkt, im Plan einen Vorschlag machen, nicht selbst entscheiden).
- **Karte:** Titel (Link «Bearbeiten» auf `/abgaben/[id]`), Modul-Badge, Typ, Deadline mit Zustand (Überfällig/Heute wie in der Liste), Prio-Badge, Status-Button wie in der Liste («In Arbeit ›»). **Dieselbe Status-Action** `?/status` wie die Liste, kein neuer Endpunkt; zusätzlich verstecktes Feld `ansicht=kanban`, damit der Rücksprung ins Kanban führt.
- **Rücksprung:** `filterAdresse` (oder eine kleine neue Funktion) kennt `ansicht`; nur die Werte `liste`/`kanban` werden angenommen (wie `waehleStatusFilter`), alles andere → Liste. Kein Toast beim Statuswechsel im Kanban (die Karte wandert sichtbar in die nächste Spalte).
- **Wiederverwendung statt Kopie:** Die Zeilen-Aufbereitung (`bereiteZeileAuf`) und das Status-Formular teilen Liste und Kanban. Wenn das Formular dafür in eine eigene kleine Komponente (`StatusButton.svelte`) wandert, ist das gewünscht – dann nutzen Tabelle und Kanban dieselbe.
- **Neue reine Funktion mit Tests** in `abgaben.js`: `gruppiereNachStatus(zeilen)` → `{ offen: [], 'in-arbeit': [], erledigt: [] }` (Reihenfolge erhalten) und `waehleAnsicht(param)`.
- **Handy (< 768 px):** Spalten untereinander (nicht horizontal scrollen), Spaltenkopf bleibt sichtbar.
- **Barrierefreiheit:** Spalten als `<section>` mit Überschrift (`<h2>`), Karten als Liste (`<ul>`), Umschalter per Tastatur erreichbar.
- **Kein Drag & Drop** (D18), keine neue Datenbankfunktion, keine Änderung am Datenmodell.

## Auftrag
Branch `feat/kanban` von `main`. **Im Plan-Modus zuerst nur den Plan** (Dateien, Funktionen, Tests, Reihenfolge, offene Fragen). Nach Freigabe umsetzen:

1. `abgaben.js`: `waehleAnsicht`, `gruppiereNachStatus`, `filterAdresse` um `ansicht` erweitern – zuerst Tests (Vitest), dann Code.
2. Status-Formular als `StatusButton.svelte` aus `AbgabenTabelle.svelte` herauslösen (Verhalten unverändert, Tests/Browser bestätigen das), Feld `ansicht` ergänzen.
3. `AbgabenKanban.svelte` (drei Spalten, Karten, Zähler, leere Spalte), Umschalter auf `/abgaben`, `load` liefert bei `ansicht=kanban` die gruppierten Zeilen und blendet den Status-Filter aus.
4. Action `status`: Rücksprung mit `ansicht`; Liste verhält sich exakt wie vorher.
5. Im Browser prüfen (Desktop 1280 px und 375 px): Umschalten hin und zurück, Modul-Filter im Kanban, Status dreimal im Kreis im Kanban (Karte wandert, man bleibt im Kanban), Status in der Liste unverändert (Toast nur, wenn die Zeile aus dem Filter fällt), Doppelklick ändert nichts, manipulierte Adresse `?ansicht=xyz` → Liste, leere Spalte, Tastatur (Tab durch Umschalter und Karten), Modul-Space unverändert.
6. Screenshots → `docs/04-prototype/screenshots/2026-12-1X_10a_*`: `kanban` (Desktop, alle drei Spalten gefüllt, eine überfällige Karte), `kanban-handy`, `kanban-modulfilter`, `umschalter-liste` (Liste mit sichtbarem Umschalter).
7. Doku: README **Kap. 4.1.1 nach Schema** mit `/erweiterung` (Beschreibung & Nutzen · Abgrenzung zum Mindestumfang · Umsetzung · Nachweise mit Screenshot + Codestellen · Bezug zur Evaluation: «Nein, aus Mockup M05/D16; wird im Usability-Test mitgeprüft»), README 3.4.2 (Kanban, `StatusButton`), Entscheid **D43** in `docs/decisions.md` (Ansicht per Adresse, Status-Filter im Kanban ausgeblendet, kein Drag & Drop), Mockup-Review M05 «Ergebnis», `docs/SCREENSHOTS.md`, Plan §7 (Zeile 10 → «10a Kanban erledigt»; Notizen/Archiv als «später/gestrichen» markieren, Grund: Produkt-Erweiterungen max. 15 Punkte, D27) und §11, `docs/ki-einsatz.md` §5, `docs/ai-log.md`, `CLAUDE.md` Status.
8. **Verständnisfragen sofort mitliefern (Lehre aus §5a):** drei Fragen zu diesem Paket mit Antwort und Codestelle direkt in `docs/04-prototype/verstaendnisfragen.md` (neuer Abschnitt «10a – Kanban», Checkbox `- [ ] Von Matteo erklärt`) und in der Schlussantwort kurz zusammenfassen.

## Modell und Werkzeuge
- **Plan:** Opus 5.5 im Plan-Modus · **Umsetzung:** Sonnet 5.5 (Modell **und** Modus nach der Freigabe umstellen, Lehre AP 2) · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen** mit Grund hier notieren: Umsetzung mit **Opus 5.5** statt Sonnet 5.5 (nach der Plan-Freigabe nicht umgestellt, Abweichung von D29). Erledigt-Spalte nicht unbegrenzt, sondern 5 Karten + «weitere anzeigen» (Entscheid Matteo im Plan-Modus, wie M05).
- **Commands/Skills:** `/erweiterung`, `/doku-check`, `/session-end`, Browser-Pane

## Akzeptanzkriterien
- [ ] Umschalter Liste/Kanban, Ansicht in der Adresse, ohne JavaScript bedienbar, ungültiger Wert → Liste
- [ ] Drei Spalten mit Zählern, Karten mit Titel, Modul, Typ, Deadline-Zustand, Priorität, Status-Button; leere Spalte mit Hinweis
- [ ] Statuswechsel im Kanban über dieselbe Action, Karte wandert, man bleibt im Kanban; Doppelklick ohne Wirkung
- [ ] Modul-Filter wirkt im Kanban; Status-Filter dort ausgeblendet
- [ ] Liste und Modul-Space verhalten sich wie vorher (Tests + Browser)
- [ ] 375 px: Spalten untereinander, alles bedienbar; Tastatur-Bedienung möglich
- [ ] Neue Funktionen mit Vitest getestet; alle Tests, Prettier und Build grün
- [ ] README 4.1.1 exakt nach Schema mit Screenshot und Codestellen; D43; Doku nachgeführt
- [ ] Drei Verständnisfragen mit Antwort in `verstaendnisfragen.md`
- [ ] `pr-reviewer` ohne offene Muss-Punkte, Bericht in `docs/extensions/2026-12-1X_pr-reviewer-10a.md`
- [ ] PR offen, Checks grün – **kein Merge** (nur auf «merge #Nr» von Matteo, nachdem er die Verständnisfragen abgehakt hat)

## Ergebnis & eigene Anpassungen
- **Issue:** #31 ist US-22 (Überfällig hervorheben), kein Kanban-Issue vorhanden → **#72** (Matteos Befehl kam nicht auf GitHub an; auf seinen Wunsch vom Agent mit dem Befehl aus dem Plan angelegt und aufs Board gesetzt).
- **Plan (16.12., Opus im Plan-Modus):** ein gemeinsamer Plan für 10a und 10b, damit Adress-Parameter, Status-Button und Filterzeile für beide passen. Entscheide von Matteo: Erledigt ab der 6. Karte aufklappbar (`<details>`), Knopf im Kanban mit dem nächsten Status, Typ-Filter in 10b wie im Rezept (#29 wird angepasst). Festgehalten in D43.
- **Umgesetzt:** `waehleAnsicht`, `leseFilter`, `filterParameter`, `gruppiereNachStatus`, `teileSpalte` mit 15 Tests (241 total); `StatusButton.svelte` (Felder heissen jetzt wie in der Adresse: `status`, `modul`, `ansicht`); `AbgabenKanban.svelte`; Umschalter und Filterzeile in `+page.svelte`.
- **Im Browser geprüft:** alle Punkte aus Schritt 5, dazu Leer-Zustand im Kanban (Reset bleibt im Kanban) und zwei gleichzeitige POSTs (nur ein Schritt). Gefunden und behoben: Svelte 5 schneidet ein Leerzeichen am Anfang eines `<span>` ab («Übung 4bearbeiten») → `aria-label` wie in der Liste.
- **Test-Konto:** `ap10-test@example.com` (lokal registriert, Testdaten über die Formulare der App, weil der Hook `.env` auch für `seed.js` sperrt) – von Matteo zu löschen wie die anderen Test-Konten.
