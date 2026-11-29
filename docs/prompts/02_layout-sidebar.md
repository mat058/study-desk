# 02 – Layout und Sidebar (AP 2)

**Datum:** 2026-11-29 · **Phase:** Prototype · **Issue:** #37

## Ziel
Eine Sidebar-Komponente für alle Seiten der App, nach Mockup, mit Icons und korrekt markiertem aktivem Bereich.

## Kontext (relevante Dateien)
`docs/03-decide/mockup-2026-11-29/2026-11-29_m03-dashboard.png`, `docs/03-decide/mockup-review/README.md` (Befunde 2, 2a, 2b), `docs/03-decide/mockup-review/icons/`, Plan Abschnitte 4 und 5

## Auftrag
Branch: `feat/layout-sidebar`. Plan-Modus, dann umsetzen:

```
Arbeitspaket 2 aus dem Implementierungsplan, Issue #37.

1. Layout-Gruppen (auth) und (app) anlegen. (app)/+layout.svelte zeigt Sidebar links und Inhalt rechts.
2. src/lib/components/Sidebar.svelte: Einträge aus einer Liste (Titel, Pfad, Icon).
   Der aktive Eintrag wird aus der aktuellen Route abgeleitet (page.url.pathname), auch für Unterseiten.
   Nur Bereiche anzeigen, die es schon gibt.
3. src/lib/components/Icon.svelte: die Lucide-SVGs aus docs/03-decide/mockup-review/icons/ als Komponente,
   Farbe über currentColor, ohne Hintergrund-Kachel.
4. Unten in der Sidebar: Name des Users und «Abmelden» (Formular mit POST an /abmelden, der Endpunkt folgt in AP 3).
5. src/routes/+error.svelte für 404 und andere Fehler, im Stil der App.
6. Tastaturbedienung und aria-current="page" für den aktiven Eintrag.

Vergleiche das Ergebnis mit dem Mockup-Screenshot und nenne mir die Unterschiede.
```

## Modell und Werkzeuge
- **Plan:** Opus (Plan-Modus, `opusplan`) · **Umsetzung:** Sonnet · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen** (z. B. `/model opus` für einen Bug) mit Grund hier notieren: **Umsetzung mit Opus 5.5 statt Sonnet** (Abweichung von D29). Grund: Matteo hat nach der Freigabe des Plans nur den Modus (Plan-Modus → Umsetzung), nicht das Modell umgestellt. Plan und Review liefen wie vorgesehen (Plan: Opus 5.5 im Plan-Modus; Review: Subagent `pr-reviewer`).
- **Commands/Skills:** Plan-Modus mit Rückfrage (Einstellungen), Subagent `pr-reviewer`, Browser-Pane der Desktop-App für die Prüfung (Desktop 1280 px, Handy 375 px), `gh` für Issue, PR und Checks; `/wrap-up` am Schluss

## Akzeptanzkriterien
- [x] Aktiver Menüpunkt stimmt auf jeder Seite (Mockup-Befund 2a) – `istAktiv()` mit Tests, im Browser auf `/`, `/abgaben`, `/module` geprüft
- [x] Icons überall gleich, ohne Kachel (Befunde 2, 2b) – eine Komponente `Icon.svelte`, eine Sidebar für alle Seiten
- [x] Screenshots → `docs/04-prototype/screenshots/2026-11-29_ap2_*.png` (von Matteo, 5 Bilder inkl. Handy mit Menü zu/offen; Review-Ausgabe in `docs/extensions/`)

## Nach der Umsetzung
1. `@agent-pr-reviewer prüfe dieses Arbeitspaket` → Befunde beheben lassen
2. Selbst im Browser testen, die drei Verständnisfragen des Reviewers beantworten
3. `/doku-check`, dann `/session-end`
4. Committen, Pull Request, Merge, Netlify prüfen

## Ergebnis & eigene Anpassungen
**Umgesetzt (Branch `feat/layout-sidebar`, 29.11.):** `src/lib/navigation.js` (Einträge, `istAktiv`, `initialen`) mit 8 Tests, `Icon.svelte`, `Sidebar.svelte`, Layout-Gruppen `(app)` und `(auth)`, Platzhalter `/abgaben` und `/module`, Menü-Button unter 768 px, `+error.svelte`.

**Eigene Anpassungen von Matteo:**
- Im Plan-Modus: «Einstellungen» nicht in die Sidebar, solange es keine Seite gibt (D33) – auf Hinweis des Agents, dass sonst ein toter Link bis zum Usability-Test bleibt.
- Nach der Umsetzung: aktiver Menüpunkt zusätzlich fett, damit er nicht nur über die Farbe erkennbar ist (Barrierefreiheit).
- Issue #47 im selben Branch erledigt: `.prettierignore` nimmt `*.md` und `.claude/` aus, `npm run lint` ist grün (Voraussetzung für die CI, #49).

**Review (`pr-reviewer`):** Urteil «erst nachbessern», vor allem wegen fehlender Doku und Screenshots. Übernommen: Sidebar-Spalte im Layout statt `:global`-Selektor, `100dvh` und Scrollen in niedrigen Fenstern, feste deutsche Fehlermeldung statt «Internal Error», Token `--farbe-text-auf-akzent`. Bewusst offen gelassen: Icon `einstellungen` bleibt vorbereitet (D33); `initialen()` zieht mit AP 3 eventuell um; `svelte-check` als Vorschlag in #49 notiert.

**Unterschiede zum Mockup (M03/M04):**
| Mockup | App | Grund |
|---|---|---|
| 8 Bereiche inkl. Kalender, Lernzeit, Noten, Archiv, Einstellungen | Dashboard, Abgaben, Module | nur vorhandene Bereiche (D26, D33) |
| Icons auf hellgrüner Kachel | Icons ohne Kachel, Farbe über `currentColor` | Mockup-Befund 2 |
| aktiver Punkt nur farbig hinterlegt | farbig hinterlegt **und fett** | nicht nur über Farbe (Plan Abschnitt 8) |
| «Matteo Rotzer», Initialen MR | Platzhalter «Max Muster» (MM) | echter Name kommt mit dem Login (AP 3); keine echten Personendaten auf Screenshots |
| Abstand der Menüpunkte 37 px | 41 px (4 px Lücke zwischen den Punkten) | Raster 4 px; Hover-Flächen berühren sich nicht |
| keine Handy-Ansicht | Kopfzeile mit Menü-Button unter 768 px | Akzeptanzkriterium #37 |
| – | Link «Zum Inhalt springen», heller Fokusrahmen | Tastaturbedienung |
