# 10c – Dashboard: kommende und überfällige Abgaben trennen (Verbesserung aus dem Usability-Test)

**Datum:** 2026-12-21 · **Phase:** Validate → Prototype · **Issue:** #77 (P1 Schwere 3, P2 Schwere 2)

> Rezept vom Chat (Claude Opus 5.6). Grundlage: `docs/05-validate/2026-12-16_kk_auswertung.md`, Kap. 6 und 7. Die Vorentscheide sind Vorschläge des Chats; Matteo bestätigt oder ändert sie mit der Plan-Freigabe.

## Ziel
Auf dem Dashboard sofort sehen, was als Nächstes ansteht. Im Kurztest fand TP2 das nicht: «Nächste 5 Abgaben» zeigte zuerst überfällige Einträge, und «Diese Woche: 0» war unverständlich.

## Kontext (relevante Dateien)
- `src/lib/dashboard.js` (`naechsteAbgaben`, `kennzahlen`, `wochenbereich`, `relativerTag`) und `dashboard.test.js`
- `src/routes/(app)/+page.server.js`, `src/routes/(app)/+page.svelte`, `src/lib/components/KpiKarte.svelte`
- `deadlineZustand` (`src/lib/abgaben.js`), `formatiereTagMonat` (`src/lib/datum.js`)
- D40 (Dashboard): Die Definition von «Diese Woche» bleibt, sie wird nur erklärt.

## Vorentscheide (Vorschlag)
**Nächste Abgaben (P1)**
- Nur noch **kommende** Abgaben: offen oder in Arbeit und Frist nicht vorbei (`deadlineZustand` = `heute` oder `offen`), früheste zuerst, höchstens 5.
- Titel «Nächste Abgaben» ohne die Zahl 5, weil es auch weniger sein können.

**Überfällig (P1)**
- Eigener Block «Überfällig» **unter** «Nächste Abgaben», nur sichtbar, wenn es welche gibt: die ältesten 3, gleiche Zeilen wie oben, relativer Tag in Rot.
- Bei mehr als 3 ein Link «Alle N überfälligen ansehen» auf `/abgaben`. Dort stehen sie beim Standardfilter und der Sortierung nach Datum schon zuoberst; **kein neuer Filter**.
- Die Karte «Überfällig» oben bleibt unverändert.

**Diese Woche (P2)**
- Zeitraum auf der Karte zeigen: «Mo 21.–So 27.12.», über den Monatswechsel «Mo 28.12.–So 03.01.».
- Bei 0 Abgaben zusätzlich die nächste Frist: «nächste: in 14 Tagen». Gibt es keine kommende, steht nur der Zeitraum.
- «Belastung hoch (≥ 3)» bleibt und ist weiterhin rot; der Zeitraum bleibt dabei neutral.

**Leere Zustände von «Nächste Abgaben»**
- Gar keine Abgaben: bisheriger Text.
- Alles erledigt: bisheriger Text «Alles erledigt – keine offenen Abgaben.»
- Nur überfällige offen: «Keine kommenden Abgaben.» (nicht «Alles erledigt»).

**Nicht in diesem Paket:** Performance (#78), Status-Button (#79), Zähler (#80), Uhrzeit bei Prüfungen (#81).

## Auftrag
Branch `feat/dashboard-naechste` von aktuellem `main`; dieses Rezept mitcommitten, `coaching/` nicht. Im Plan-Modus Plan vorlegen und auf die Freigabe warten. Danach:

1. **Tests zuerst** (`dashboard.test.js`):
   - `naechsteAbgaben(abgaben, jetzt, n = 5)`: ohne überfällige und erledigte; heute später zählt, heute schon vorbei nicht. Der bestehende Test, der `alt` zuerst erwartet, wird bewusst geändert.
   - `ueberfaelligeAbgaben(abgaben, jetzt)`: älteste zuerst, ohne erledigte, Eingabe bleibt unverändert. `kennzahlen` nutzt dieselbe Funktion.
   - `wochenText(jetzt)`: normale Woche, Monatswechsel, Jahreswechsel.
2. `dashboard.js` umsetzen. **Achtung:** Die Reihenfolge der Parameter von `naechsteAbgaben` ändert sich, alle Aufrufe anpassen.
3. `+page.server.js`: `naechste`, `ueberfaellige` (höchstens 3) und die Texte der Wochenkarte liefern. Weiterhin nur zwei Datenbank-Aufrufe und keine `userId` an den Browser.
4. `+page.svelte` und `KpiKarte.svelte`: beide Listen über ein gemeinsames `{#snippet}`, damit die Zeile nur einmal im Code steht. «Überfällig» nicht nur über die Farbe zeigen.
5. **Im Browser prüfen** (Desktop und 375 px, Tastatur): beide Blöcke, nur überfällige, nur kommende, alles erledigt, leeres Konto, Woche mit 0 und mit 3 oder mehr Abgaben.
6. **Screenshots** nach `docs/04-prototype/screenshots/` mit Datum `JJJJ-MM-TT_10c_`: `dashboard-nachher`, `woche-null`, `nur-ueberfaellig`, `dashboard-handy`. Vorher-Bild ist vorhanden: `2026-12-16_ap9_demo-dashboard.jpg`.
7. **Doku:**
   - README 3.5 «Abgeleitete Verbesserungen»: P1 und P2 umgesetzt, mit Vorher/Nachher; README 3.4 anpassen, wo das Dashboard beschrieben ist
   - Auswertung Kap. 7: Stand bei Prio 1
   - Entscheid **D45**, mit Verweis bei D40
   - Implementierungsplan §7, `docs/SCREENSHOTS.md`, `docs/ki-einsatz.md` §5, `docs/ai-log.md`, Status in `CLAUDE.md`
   - `docs/prompts/README.md`: fehlende Zeilen 08 bis 10c ergänzen
   - Als **Verbesserung des Mindestumfangs** dokumentieren, nicht als Erweiterung nach Kap. 4
8. **Drei Verständnisfragen** (ab Nr. 29) in `docs/04-prototype/verstaendnisfragen.md`, mit Antwort und Codestelle: Warum braucht `naechsteAbgaben` jetzt `jetzt`? Warum gilt eine Abgabe von heute 08:00 am Nachmittag als überfällig? Warum genügt der Link auf `/abgaben` ohne neuen Filter?

## Modell und Werkzeuge
- **Plan:** Opus (Plan-Modus) · **Umsetzung:** Sonnet (Modell **und** Modus umstellen) · **Review:** Subagent `pr-reviewer` (Opus). Genaue Versionen beim Ausführen notieren.
- **Abweichungen** mit Grund hier notieren: _keine geplanten; zwei kleine Abweichungen bei der Umsetzung siehe «Ergebnis & eigene Anpassungen»_
- **Commands/Skills:** `/doku-check`, `/session-end`, Browser-Pane

## Akzeptanzkriterien
- [x] «Nächste Abgaben» enthält nie eine überfällige oder erledigte Abgabe
- [x] Überfällige stehen in einem eigenen Block, der ohne überfällige verschwindet
- [x] «Diese Woche» zeigt den Zeitraum und bei 0 die nächste Frist
- [x] Alle leeren Zustände haben den richtigen Text
- [x] Neue Funktionen getestet; alle Tests, Prettier und Build grün
- [x] 375 px und Tastatur bedienbar (Tastatur von Claude geprüft; **375 px von Matteo in den Chrome-DevTools geprüft**, 22.12.2026, nichts abgeschnitten)
- [x] Vorher/Nachher im README 3.5, D45, restliche Doku nachgeführt
- [x] Drei Verständnisfragen vorhanden
- [x] `pr-reviewer` ohne offene Muss-Punkte am Code, Bericht in `docs/extensions/2026-12-21_pr-reviewer-10c.md` (Muss «375 px» durch Matteos Prüfung erledigt, siehe Nachtrag im Bericht)
- [ ] PR mit `Closes #77` offen, Checks grün; **kein Merge** ohne «merge #Nr» von Matteo

## Ergebnis & eigene Anpassungen
- **Plan:** Opus 5.5 im Plan-Modus, Vorentscheide unverändert übernommen. **Umsetzung:** Sonnet 5.5 (Modell und Modus umgestellt); Versionen: `claude-opus-5-5` und `claude-sonnet-5-5`, Terminal-Session. Review: `pr-reviewer`, Bericht `docs/extensions/2026-12-21_pr-reviewer-10c.md`.
- **Umgesetzt:** `naechsteAbgaben(abgaben, jetzt, n)`, `ueberfaelligeAbgaben`, `wochenText`, `wochenHinweis` und die Konstante `UEBERFAELLIG_ANZAHL` in `dashboard.js` (Tests zuerst); `+page.server.js` mit gemeinsamer `zeile()`-Funktion; `+page.svelte` mit `{#snippet abgabeZeile}`; `KpiKarte` mit neuer Zusatzzeile `zusatz`.
- **Abweichungen vom Rezept:** `wochenHinweis` ist eine eigene, getestete Funktion (im Rezept nur «Texte der Wochenkarte»); die Karte «Diese Woche» bekommt den Zeitraum als eigene neutrale Zeile statt im Untertitel, damit er bei der roten Warnung grau bleibt.
- **Im Browser geprüft** (Testkonto, Seed von Matteo, Desktop 1920 px, Claude bei 757 px, Handy-Bild von Matteo bei 375 px): beide Blöcke, nur überfällige, nur kommende (Woche 0 mit «nächste: in 6 Tagen»), alles erledigt, leeres Konto, 4 überfällige mit Link «Alle 4 überfälligen ansehen», Tab-Reihenfolge mit sichtbarem Fokus. **375 px:** Claude konnte es nicht einstellen (Fenster im Browser-Werkzeug mindestens 500 px, Viewport nicht einstellbar); Matteo hat es in den Chrome-DevTools geprüft und `dashboard-handy.jpg` selbst aufgenommen. **Nicht geprüft:** Screenreader.
- **375 px:** Das Handy-Bild `dashboard-handy.jpg` stammt von Matteo (DevTools, 375 px, 22.12.2026); Claudes Bild bei 757 px wurde ersetzt.
