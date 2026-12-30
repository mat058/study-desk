# Prompt-Rezepte

Versionierte, wiederverwendbare Aufträge an KI-Agenten (Claude Code). Belegt den KI-Workflow für Kap. 4.2 und 6.

- Ein Rezept pro Datei: `NN_kurzname.md` (z. B. `01_crud-grundgeruest.md`)
- Aufbau: **Ziel · Kontext (Dateien) · Auftrag · Akzeptanzkriterien · Ergebnis/Notizen**
- Nach der Ausführung: Ergebnis + eigene Anpassungen notieren und im `docs/ai-log.md` verlinken.

## Rezepte
| Nr. | Rezept | Arbeitspaket | Issue |
|---|---|---|---|
| 00 | [Implementierung planen](00_plan-implementierung.md) | Start | #36, #37 |
| 01 | [Grundlage und Datenmodell](01_grundlage-und-datenmodell.md) | AP 0 + 1 | #36, #46 |
| 02 | [Layout und Sidebar](02_layout-sidebar.md) | AP 2 | #37 |
| 03 | [Registrieren, Anmelden, Abmelden](03_login.md) | AP 3 | US-01–03 |
| 04 | [Toast für Erfolg und Fehler mit Flash-Cookie](04_toast.md) | AP 4 | #48, D30 |
| 05 | [Module: Liste, erfassen, bearbeiten, löschen + Seed](05_module.md) | AP 5 | #19, #20, #38 |
| 06 | [Abgaben: Liste, erfassen, bearbeiten, löschen, Statuswechsel](06_abgaben.md) | AP 6 | #22–#25 |
| 07 | [Dashboard mit Kennzahlen, nächsten Abgaben, Leer-Zustand M19](07_dashboard.md) | AP 7 | #26, #32, #16 |
| 08 | [Modul-Space](08_modul-space.md) | AP 8 | #21 |
| 09 | [CI und Demo-Konto](09_ci-demo.md) | AP 9 | #49, #38, #47 |
| 09b | [Nachbereitung des autonomen Laufs](09b_nachbereitung-doku.md) | Nachbereitung | #38, #57 |
| 10a | [Kanban der Abgaben](10a_kanban.md) | 10a | #72 |
| 10b | [Suche, Typ-Filter, Sortierung, Status zurück](10b_suche-sortierung.md) | 10b | #29, #74 |
| 10c | [Dashboard: kommende und überfällige Abgaben trennen](10c_dashboard-naechste.md) | 10c | #77 |
| 10e | [Prüfung: Uhrzeit nicht mit 23:59 vorbelegen](10e_pruefung-uhrzeit.md) | 10e | #81 |
| 10f | [Semesterprogramm als PDF importieren (KI liest, Mensch prüft)](10f_pdf-import-ki.md) | 10f | #41 |
| 10g | [Modul aus PDFs erstellen, Termine ohne Datum, Modulinfos](10g_modul-aus-pdf.md) | 10g | #41 |
| 10h | [Flexible Termine und aufgeräumter Import](10h_termin-flexibel-import-design.md) | 10h | #41 |
| 10j | [Import-Oberfläche, einfache Felder, Status und Kanban, Termin-Details](10j_import-oberflaeche-und-details.md) | 10j | #41 |
| 10l | [Wöchentliche Übungen: gemeinsame Frist und Gruppe](10l_uebungen.md) | 10l | #41 |
| 10k | [Noten](10k_noten.md) | 10k | US-31 |
| 10i | [Kalender als dritte Ansicht der Termine](10i_kalender.md) | 10i | US-26 |
| 10m | [Feinschliff der Oberfläche](10m_feinschliff-oberflaeche.md) | 10m | #79, #80, #57 |
| 10n | [Tempo und Technik](10n_tempo-und-technik.md) | 10n | #78, #110, #95, #117 |
| 10o | [Einstellungen: Name, Passwort, Konto löschen](10o_einstellungen.md) | 10o | #118 |
| 10r | [Punkte aus dem eigenen Durchgang](10r_eigener-durchgang.md) | 10r | #14, #43, #28 |
| 10s | [Lernzeit](10s_lernzeit.md) | 10s | US-33 bis US-35 |
| 10t | [Facelift der App](10t_facelift.md) | 10t | #132 |
| 10u | [Eine PDF-Ablage für alles](10u_eine-pdf-ablage.md) – **zurückgestellt**, nicht umgesetzt (30.12.); Entscheid nach Aufgabe A2 im Test | – | US-17 |
| 10v | [Import und Modulformular aufgeräumt](10v_import-aufgeraeumt.md) | 10v | #134 |
| 10w | [Termine und Leistungsnachweise getrennt](10w_leistungsnachweise-getrennt.md) | 10w | #136, PR #137 |
