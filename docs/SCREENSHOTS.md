# Screenshot-Konvention

- **Ablage:** im Ordner der jeweiligen Phase (`docs/0X-.../`), Erweiterungen in `docs/extensions/`, GitHub/Board in `docs/organisation/`
- **Name:** `JJJJ-MM-TT_kurzbeschreibung.png`, z. B. `2026-12-02_detailseite-bearbeiten.png`
- **Vorher/Nachher:** `..._vorher.png` / `..._nachher.png` (wichtig für Verbesserungen aus der Evaluation)
- **Mac:** `Cmd+Shift+4` (Ausschnitt), `Cmd+Shift+4` + Leertaste (Fenster). Browserfenster auf ca. 1440 px Breite, für Mobile-Ansicht DevTools (iPhone-Grösse)
- **Keine echten Personendaten Dritter** auf Screenshots (Testdaten verwenden). Der eigene Name des Autors ist in Ordnung – er steht ohnehin im README; E-Mail-Adressen mit `@example.com`/`@test.com` (Präzisierung 01.12. nach Reviewer-Hinweis)
- **Einbinden in README:** `![Beschreibung](docs/04-prototype/screenshots/datei.png)` + 1–2 Sätze Erklärung darunter

## Checkliste (wird laufend abgehakt)
- [x] Skizzen-Varianten (Original + verbessert) → 3.2 (19.11.: iPad-PDF + 14 Wireframes)
- [x] Figma-Mockup, alle Screens → 3.3 (24.11.: 14 Screens + 4 Overlays in `docs/03-decide/mockup/`; Verbindungen zwischen den Screens als Screen-Flow in `docs/03-decide/workflows/wf-0-screenflow.png`)
- [x] Mockup-Prüfung Vorher/Nachher → 3.3 (29.11.: `docs/03-decide/mockup-review/`, nach Absprache mit Max Meisterhans)
- [x] Neuer Gesamtexport des Mockups nach der Prüfung (29.11., 19 Screens) → `docs/03-decide/mockup-2026-11-29/` (alter Export in `mockup/` bleibt)
- [x] User Journey Map → 3.3 (aus Übung 9 verlinkt; Workflows als Flowcharts in `docs/03-decide/workflows/`)
- [x] `npm test` grün im Terminal (69 Tests, AP 1) → `docs/04-prototype/screenshots/2026-11-29_ap1_npm-test.png` (3.4.2)
- [x] Prüfskript `db.js` gegen Atlas, «Alles OK» (AP 1) → `docs/04-prototype/screenshots/2026-11-29_ap1_pruefskript-atlas-ok.png` (3.4.2)
- [ ] Alle Hauptscreens der fertigen App → 3.4.1
- [x] Sidebar auf dem Dashboard, Desktop ca. 1440 px (AP 2) → `docs/04-prototype/screenshots/2026-11-29_ap2_sidebar-dashboard.png` (3.4.1)
- [x] Sidebar auf `/module`, «Module» markiert (AP 2, Befund 2a) → `docs/04-prototype/screenshots/2026-11-29_ap2_sidebar-module-aktiv.png` (3.4.1)
- [x] Handy-Breite, DevTools iPhone (AP 2): Menü zu → `docs/04-prototype/screenshots/2026-11-29_ap2_sidebar-mobile.png`, Menü offen → `docs/04-prototype/screenshots/2026-11-29_ap2_sidebar-mobile-menue-offen.png` (3.4.1, nebeneinander)
- [x] Fehlerseite 404 unter `/gibtsnicht` (AP 2) → `docs/04-prototype/screenshots/2026-11-29_ap2_fehlerseite-404.png` (3.4.1)
- [x] Login-Karte vor dem Foto, leer (AP 3) → `docs/04-prototype/screenshots/2026-12-01_ap3_login.jpg` (3.4.1; Foto-Screens als JPG, 1920 px, sonst 2 MB pro PNG)
- [x] Login nach falscher Eingabe mit roter Meldung (AP 3) → `docs/04-prototype/screenshots/2026-12-01_ap3_login-fehler.jpg` (3.4.1)
- [x] Registrieren mit Feldfehlern, Name/E-Mail bleiben stehen (AP 3) → `docs/04-prototype/screenshots/2026-12-01_ap3_registrieren-fehler.jpg` (3.4.1)
- [x] Dashboard nach dem Registrieren mit «Hallo …» und Name in der Sidebar (AP 3) → `docs/04-prototype/screenshots/2026-12-01_ap3_dashboard-hallo.png` (3.4.1)
- [x] 404 innerhalb der App mit Sidebar, `/gibtsnicht` angemeldet (AP 3) → `docs/04-prototype/screenshots/2026-12-01_ap3_404-mit-sidebar.png` (3.4.1)
- [ ] Getestete Version (Startseite mit sichtbarer Version) → 3.5
- [ ] Vorher/Nachher jeder Verbesserung aus der Evaluation → 3.5 / 4
- [ ] Jede Erweiterung → 4.x
- [ ] GitHub Board, Issues, Commit-Historie → 4.2 / 5
- [ ] Agent-Workflow: Ausgabe `/doku-check` in Claude Code → `docs/extensions/JJJJ-MM-TT_agent-doku-check.png` (4.2.2)
- [ ] Agent-Workflow: `/model` mit «opusplan» in Claude Code → `docs/extensions/JJJJ-MM-TT_agent-opusplan.png` (4.2.2)
- [x] Ausgabe `/security-check` nach Login (AP 3) → `docs/extensions/2026-11-29_security-check.png` (4.2.2)
- [x] Review-Subagent `pr-reviewer` zu AP 3 (zweiter Lauf 01.12.), Originalbericht als Text → `docs/extensions/2026-12-01_pr-reviewer-ap3.md` (4.2.2)
- [x] Hook blockiert `.env`-Zugriff (Claude Code) → `docs/extensions/2026-11-29_hook-env-blockiert.png` (4.2.2)
- [x] Review-Subagent `pr-reviewer` (AP 2), Zusammenfassung in Claude Code → `docs/extensions/2026-11-29_pr-reviewer.png` (4.2.2); bei AP 3 besser den Originalbericht des Subagents aufnehmen
- [ ] Commit-Historie (Conventional Commits) → `docs/organisation/JJJJ-MM-TT_commit-historie.png` (4.2.3)
- [ ] Erster Pull Request → `docs/organisation/JJJJ-MM-TT_pull-request.png` (4.2.3)
