# Quellen & Lizenzen

Pflicht (Bestehensvoraussetzung «Urheberrecht»). Jedes fremde Bild, Icon, Font, Code-Snippet, Template eintragen.

| Was | Wo verwendet | Quelle / Link | Lizenz / Nutzungsbedingungen |
|---|---|---|---|
| SvelteKit-Starter (exercise-routing_starter) | Projektgerüst | ZHAW Prototyping, Übung 5 | Kursmaterial |
| README-Vorlage | README.md | ZHAW Prototyping, Moodle | Kursmaterial |
| Schrift Inter (Rasmus Andersson) | Figma-Wireframes/Mockup | https://rsms.me/inter/ | SIL Open Font License 1.1 |
| Schrift Inter, Variable Font (Datei `inter-latin-wght-normal.woff2`, Latin-Teilmenge, 48 KB; Lizenztext als `Inter-OFL.txt` dabei) | App: `static/fonts/`, eingebunden in `src/app.css` | npm-Paket `@fontsource-variable/inter` 5.x, Datei von https://cdn.jsdelivr.net/npm/@fontsource-variable/inter@5/files/ (Original: https://github.com/rsms/inter) | SIL Open Font License 1.1 (Weitergabe mit Lizenztext erlaubt) |
| Foto Herbstwald im Nebel (von Matteo ausgewählt) | Hintergrund Login/Registrieren im Figma-Mockup (M01, M02); Datei: `docs/03-decide/mockup/assets/login-hintergrund_herbstwald.jpg`. In der App (AP 3): auf 1920 px verkleinert als `src/lib/assets/login-hintergrund.jpg`, eingebunden in `src/routes/(auth)/+layout.svelte` | **Platzhalter** (D35, Issue #57; Entscheid Matteo, 01.12.2026): Das Foto bleibt nur vorläufig im Prototyp und wird vor der Abgabe durch ein eigenes oder frei lizenziertes Foto ersetzt; Quelle/Fotograf dann hier eintragen | _offen – wird beim Ersatz eingetragen_ |
| Lucide Icons v1.84.0 (layout-dashboard, list-checks, book-open, calendar, timer, chart-column, archive, settings; 16 px, Farbe #9FD3C7 angepasst) | Sidebar im Figma-Mockup (Komponente NavItem); Dateien: `docs/03-decide/mockup-review/icons/`. In der App (AP 2): Pfade von layout-dashboard, list-checks, book-open, settings sowie zusätzlich menu und x (Menü-Button) in `src/lib/components/Icon.svelte`. AP 4: zusätzlich circle-check und circle-alert für den Toast (Pfade aus `lucide-static` v1.84.0, `icons/circle-check.svg` und `icons/circle-alert.svg`), Farbe über `currentColor` | https://lucide.dev (npm `lucide-static`) | ISC License, siehe `icons/LICENSE-lucide.txt`; Lizenzhinweis auch als Kommentar in `Icon.svelte` |
