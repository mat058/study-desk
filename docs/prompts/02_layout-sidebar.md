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
- **Abweichungen** (z. B. `/model opus` für einen Bug) mit Grund hier notieren: _keine_
- **Commands/Skills:** _nach der Ausführung eintragen (z. B. `/doku-check`, `/session-end`)_

## Akzeptanzkriterien
- [ ] Aktiver Menüpunkt stimmt auf jeder Seite (Mockup-Befund 2a)
- [ ] Icons überall gleich, ohne Kachel (Befunde 2, 2b)
- [ ] Screenshot → `docs/04-prototype/screenshots/JJJJ-MM-TT_sidebar.png`

## Nach der Umsetzung
1. `@agent-pr-reviewer prüfe dieses Arbeitspaket` → Befunde beheben lassen
2. Selbst im Browser testen, die drei Verständnisfragen des Reviewers beantworten
3. `/doku-check`, dann `/session-end`
4. Committen, Pull Request, Merge, Netlify prüfen

## Ergebnis & eigene Anpassungen
_nach der Ausführung ausfüllen_
