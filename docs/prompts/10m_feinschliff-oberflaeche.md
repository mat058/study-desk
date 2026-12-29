# 10m – Feinschliff der Oberfläche (iPhone, Desktop, Rückmeldungen)

**Datum:** 2026-12-29 · **Phase:** Prototype (Verbesserungen vor dem Usability-Test) · **Issues:** #79, #80, #57 · **Vorgänger:** 10i · **Parallel dazu:** 10n (Worktree) · **Entscheid:** D57

> Keine neuen Funktionen. Danach ist die Oberfläche bereit für die getestete Version (#14).

## Ziel
Die App lässt sich auf dem iPhone ohne Zoomen und ohne langes Scrollen bedienen, und jede Statusänderung wird sichtbar bestätigt.

## Kontext
Anlass: Prüfung aller Seiten am 28.12. (Chrome, 390 px und 1440 px, Demo-Daten) und Kurztest vom 16.12. (P3, P6).

| # | Befund | Wo |
|---|---|---|
| 1 | Eingabefelder 14 px, Safari zoomt beim Antippen hinein | `src/app.css`, `Feld`, `TextFeld`, `AuswahlFeld`, weitere `<input>`/`<select>` |
| 2 | Filter füllen auf dem Handy fast den ersten Bildschirm | `(app)/abgaben/+page.svelte` |
| 3 | Umschalter 29 px, Hauptbuttons 37–39 px hoch | `SegmentAuswahl`, `.umschalter`, `Button`, `.button` |
| 4 | «Anzeigen» rutscht in der Liste bei 1440 px auf eine zweite Zeile | `(app)/abgaben/+page.svelte` |
| 5 | Titel in Liste und Kanban nicht anklickbar, im Dashboard schon | `AbgabenTabelle`, `AbgabenKanban` |
| 6 | Nach dem Statuswechsel unklar, ob gespeichert (#79, P3) | `statusMeldung` in `src/lib/abgaben.js` |
| 7 | «10 von 13 Einträgen»: Wo sind die anderen? (#80, P6) | Kopfzeile in `(app)/abgaben/+page.server.js` |
| 8 | Favicon ist das Svelte-Logo | `src/lib/assets/favicon.svg` |
| 9 | Platzhalter «Matteo Rotzer» | `(auth)/registrieren/+page.svelte` |
| 10 | Keine Datenschutz-Seite | neu |
| 11 | Login-Foto war ein Platzhalter (#57) | **schon ersetzt** (Chat, 29.12.), uncommittet |
| 12 | Grün passt nicht zum neuen Foto (Wunsch Matteo) | **schon angepasst** in `src/app.css`, uncommittet |

## Vorentscheide
- **1:** 16 px für `input`, `select`, `textarea` bei `(max-width: 767px), (pointer: coarse)`, an einer Stelle. Achtung: Mehrere Komponenten setzen `font: inherit` mit höherer Spezifität und überschreiben eine Regel in `app.css`. Zoomen nie per `viewport` sperren.
- **2:** Auf dem Handy bleibt die Suche sichtbar, der Rest steckt hinter «Filter», zugeklappt. Sind Filter aktiv, sieht man das am Knopf. Muss ohne JavaScript bedienbar sein. Desktop unverändert.
- **3:** Mindestens 44 px auf Touch-Geräten, Desktop darf kompakt bleiben.
- **5:** Klick auf den Titel öffnet «Bearbeiten», gleiches Ziel wie das Zahnrad. Der aufklappbare Titel im Modul-Space (D53) bleibt. Ziehen im Kanban darf nicht leiden (`draggable="false"` am Link).
- **6:** Toast bei jedem Statuswechsel, z. B. «‹Titel› ist jetzt ‹Erledigt›.» Verschwindet die Zeile wegen des Filters, bleibt der bisherige Zusatz. Gilt für Liste, Kanban (auch Ziehen), Kalender, Modul-Space. Ersetzt den Teil «kein Toast» aus D39. Das Symbol aus #79 ist mit D52 (▾ und Menü) schon erledigt.
- **7:** In der Liste mit Standardfilter zusätzlich «3 erledigte ausgeblendet – anzeigen» als Link auf Status «Alle», übrige Filter bleiben. Bei 0 nichts zeigen. Die Zahl zählt nur Erledigte, die zu den übrigen Filtern passen.
- **12:** Entscheid Matteo: Sidebar und Akzent folgen dem Grün im Foto (wärmer, weniger Türkis). Kontraste gerechnet: Weiss auf Akzent 5.28 (vorher 4.91), Akzent auf Seitenfläche 4.81 (vorher 4.47, unter dem WCAG-Wert 4.5), Icons auf Sidebar 7.92, «Abmelden» beim Hover 5.71. Rote, gelbe und Erfolgsfarben bleiben. In D57 festhalten, Abweichung vom Figma-Mockup in README 3.4 nennen.
- **8:** Einfaches eigenes SVG in den App-Farben, kein fremdes Logo, bei 16 px erkennbar.
- **9:** Neutraler, erfundener Name.
- **11 und 12:** Diese sechs Dateien liegen bereits geändert im Ordner und gehören als erster Commit in diesen PR, `feat: neues Login-Foto und passende Grüntöne (#57)`: `src/lib/assets/login-hintergrund.jpg`, `src/routes/(auth)/+layout.svelte`, `src/app.css`, `docs/sources.md`, `docs/decisions.md` (Nachtrag D35), `docs/04-prototype/implementierungsplan.md`. Beim Branch-Wechsel nicht verwerfen. Offen für dich: README 3.4 («Herbstwald-Foto») und Login-Screenshots erneuern, KI-Log, Hinweise auf #57 in `CLAUDE.md`. #57 erst schliessen, wenn auch der alte Eintrag «Herbstwald» in `sources.md` geklärt ist (Matteo fragen).
- **10:** `/datenschutz`, öffentlich (ausserhalb von `(app)`), verlinkt bei Login, Registrieren und in der Sidebar. Kurz: Studienprojekt der ZHAW, welche Daten (Name, E-Mail, Passwort nur als Hash, Module, Termine, Noten), wo (MongoDB Atlas, Netlify), PDFs gehen beim Import an Claude (Anthropic), nur technisch nötige Cookies, kein Tracking, Konto löschen auf Anfrage. **Jede Aussage zuerst im Code prüfen**; nichts über Serverstandorte oder Löschfristen behaupten, das nicht belegt ist. Kontakt: im Plan bei Matteo nachfragen.

## Auftrag
1. `git fetch`, neuer Branch `feat/feinschliff` von `origin/main`. Der Ordner `coaching/` bleibt uncommittet.
2. Plan im Plan-Modus, auf Freigabe warten. Dann Tests zuerst für 6 und 7.
3. Browser: 390 px, 1024 px, 1440 px, Tastatur, ohne JavaScript.
4. `pr-reviewer`, PR erstellen. Kein Merge ohne «merge #Nr».

**Abgrenzung zu 10n (läuft parallel):** `src/lib/server/`, `src/routes/(app)/module/**/+page.server.js`, `package*.json` nicht anfassen. In `abgaben/+page.server.js` nur Kopfzeile und Meldung ändern.

## Akzeptanzkriterien
- [ ] Kein Eingabefeld unter 16 px auf dem Handy, auch Login, Noten und Import
- [ ] Auf «Termine» ist bei 390 px der erste Termin ohne Scrollen sichtbar
- [ ] Umschalter und Hauptbuttons auf dem Handy mindestens 44 px hoch
- [ ] Filterzeile der Liste bei 1440 px einzeilig
- [ ] Titel in Liste und Kanban anklickbar, Ziehen geht weiterhin
- [ ] Jeder Statuswechsel wird bestätigt, auch ohne JavaScript
- [ ] Hinweis auf ausgeblendete Erledigte stimmt mit Modul-, Typ- und Suchfilter
- [ ] Favicon, Platzhalter, `/datenschutz` ohne Login erreichbar
- [ ] Matteo prüft auf dem echten iPhone (Deploy-Preview)
- [ ] Vorher/Nachher-Screenshots bei 390 px (Demo-Daten), README 3.5 (Bezug P3, P6), D57, Doku wie üblich

## Modell und Werkzeuge
- **Plan und Review:** Opus · **Umsetzung:** Sonnet

## Ergebnis & eigene Anpassungen
- Umgesetzt am 29.12.2026. Plan: Opus 5.6, Umsetzung: Sonnet 5.6.
- Einzeilige Filterzeile ab 1400 px statt 1200 px: Darunter wurde Text in den Auswahlfeldern abgeschnitten.
- Demo-Daten über die Formulare statt `seed.js`, weil der `.env`-Hook den Aufruf sperrt.
- Gemessen im Headless-Chrome (390, 1024, 1440 px, mit und ohne JavaScript). Test auf dem echten iPhone: offen (Matteo).
