# Mockup-Prüfung und eigene Anpassungen (29.11.2026)

**Bezug:** Übung 10 / Kap. 3.3 Decide · Figma-Datei: <https://www.figma.com/design/XofFCUkretdp9KRkDgiZRn> → Seite «2 Mockup»

## Absprache mit Max Meisterhans

Das Mockup aus Übung 10 wurde nach meinen Skizzen und Entscheiden von Claude (Anthropic) über die Figma-Schnittstelle umgesetzt (siehe [D20](../../decisions.md)). Weil Übung 10 «keine Verwendung von KI-Funktionen» verlangt, habe ich am 25.11.2026 bei Max Meisterhans nachgefragt.

**Antwort (E-Mail vom 25.11.2026):** Der KI-Einsatz ist in Ordnung, wenn die Überprüfung mehr ist als ein «ist ok» und Überprüfung und Anpassungen sauber dokumentiert sind. Er hat darum gebeten, in der Doku festzuhalten, dass dies so mit ihm abgesprochen ist, da Mirella Moser diesen Teil bewertet.

> **Vermerk:** Der KI-Einsatz beim Mockup und das hier dokumentierte Vorgehen sind **mit Max Meisterhans abgesprochen (E-Mail vom 25.11.2026)**. Mirella Moser wurde am 29.11.2026 per E-Mail darüber informiert.

Beleg: [Screenshot der E-Mail](../2026-11-25_mail-max-ki-mockup-absprache.png)

## Vorgehen der Prüfung

1. Jeden Screen in Figma geöffnet und mit meinen iPad-Skizzen ([PDF](../../02-sketch/original/2026-11-19_ipad-skizzen-original.pdf)) und den Entscheiden D16–D20 verglichen.
2. Pro Screen geprüft: Ablauf (passt er zum Workflow?), Beschriftungen (versteht ein Nutzer sie?), Feedback (Fehler- und Erfolgsmeldungen), Konsistenz (Farben, Abstände, gleiche Muster), fehlende Zustände (z. B. leere Daten).
3. Befunde **selbst in Figma** angepasst (ohne KI-Agent). Claude hat nur die Icon-Dateien heruntergeladen (siehe unten), Screenshots benannt und abgelegt und diese Doku formuliert.
4. Vorher/Nachher-Screenshots abgelegt (dieser Ordner). Als Vorher-Bild dient jeweils der Export vom 24.11. aus [`../mockup/`](../mockup/).
5. Befunde, die im Code ohnehin neu gebaut werden, sind als «→ Implementierung» markiert und fliessen in Übung 11 ein.

## Befunde und Anpassungen

| # | Screen | Prüfpunkt | Befund | Anpassung (selbst in Figma) | Nachweis |
|---|---|---|---|---|---|
| 1 | M01 Login | Beschriftung / Feedback | In der Fehlerbox stand «Fehlerzustand: «E-Mail oder Passwort falsch»» – eine Design-Notiz, kein Text für Nutzer | Text zu «E-Mail oder Passwort ist falsch.», zentriert; dunkleres Rot für besseren Kontrast | [vorher](2026-11-29_01-login-fehlermeldung_vorher.png) · [Zwischenstand](2026-11-29_01-login-fehlermeldung_zwischenstand.png) · [nachher](2026-11-29_01-login-fehlermeldung_nachher.png) |
| 1 | M01 Login | Layout | Untertitel «Melde dich an, um …» macht die Karte länger, ohne Information zu liefern | Untertitel entfernt → kompaktere Karte (eigener Designentscheid) | wie oben |
| 1b | M02 Registrieren | Konsistenz / Beschriftung | Gleiches Muster wie im Login: Untertitel ohne Mehrwert, Erfolgsbox mit Design-Notiz «Erfolg: «…»» | Untertitel entfernt, Text zu «Konto erstellt – du bist angemeldet»; Login und Registrieren jetzt einheitlich | [vorher](2026-11-29_01b-registrieren-kompakt_vorher.png) · [nachher](2026-11-29_01b-registrieren-kompakt_nachher.png) |
| 2 | Sidebar (alle Screens mit Navigation) | Orientierung / Konsistenz | Vor jedem Menüpunkt nur ein hellgrünes Platzhalter-Quadrat, Bereiche nicht auf einen Blick erkennbar | Platzhalter durch Icons ersetzt (Lucide, ISC-Lizenz): Dashboard, Abgaben, Module, Kalender, Lernzeit, Noten, Archiv, Einstellungen | [vorher](2026-11-29_02-sidebar-icons_vorher.png) · [nachher (M03)](2026-11-29_02-sidebar-icons_nachher.png) · [Icons](icons/) |
| 3 | **neu: M19 Leerer Start** | Fehlender Zustand | Im Mockup sind alle Screens mit Beispieldaten gefüllt. Der erste Zustand nach dem Registrieren (noch keine Module, keine Abgaben) fehlte – genau den sieht aber jede neue Nutzerin zuerst | Neuer Screen aus M03 abgeleitet: Kennzahlen auf 0, Notenschnitt «–» statt «0.00» (wäre irreführend), Willkommens-Karte, Hinweis «Noch keine Abgaben – sie erscheinen hier, sobald du welche erfasst», gestrichelte Karte «+ Modul hinzufügen» genau dort, wo später die Module stehen (eigener Designentscheid statt eines zusätzlichen Buttons) | [Zwischenstand](2026-11-29_03-m19-leerer-start_zwischenstand.png) · [nachher](2026-11-29_03-m19-leerer-start_nachher.png) |
| 4 | M04 Abgaben – Liste | Beschriftung | Untertitel «12 Einträge», sichtbar sind wegen des Filters aber nur 7 | → Implementierung: Anzahl dynamisch «7 von 12 Einträgen» | – |
| 5 | M04 Abgaben – Liste | Feedback | «Übung 4» ist überfällig, erkennbar nur an der roten Datumsfarbe (schlecht für Farbsehschwäche) | → Implementierung: zusätzlicher Badge «Überfällig» | – |
| 6 | M06 Abgabe-Formular | Feedback | Nach «Speichern» gibt es keine sichtbare Rückmeldung (Übung 11 verlangt Erfolgs-/Fehlermeldungen) | → Implementierung: Erfolgsmeldung (Toast) «Abgabe gespeichert» als wiederverwendbare Komponente | – |
| 7 | M06 Abgabe-Formular | Lesbarkeit | Ausgefüllte Werte sind grau wie Platzhalter, man sieht nicht, was eingegeben ist | → Implementierung: Werte in normaler Textfarbe, nur Platzhalter grau | – |
| 2a | Sidebar (M04, M05, M07, M08, M10–M13, M16) | Orientierung | Nach dem Einsetzen der Icons ist im Gesamtexport auf allen diesen Screens «Dashboard» als aktiver Bereich markiert statt des jeweiligen Bereichs (Kontrolle am Export vom 29.11.) | **bewusst nicht mehr im Mockup** → Implementierung: aktiver Menüpunkt wird im Code aus der aktuellen Route abgeleitet | [Export 29.11.](../mockup-2026-11-29/) |
| 2b | Sidebar in M06, M09 (Modal-Screens) | Konsistenz | Hinter den Formular-Modals hat die abgedunkelte Sidebar noch die alten Platzhalter-Quadrate | **bewusst nicht mehr im Mockup** → Implementierung: eine Sidebar-Komponente für alle Seiten, darum automatisch einheitlich | [Export 29.11.](../mockup-2026-11-29/) |
| 8 | Seite «2 Mockup» | Ordnung der Datei | Titeltext überlappt das Label «M01 Login»; verwaiste Ebene «Ellipse 1»; Overlays M14/M15/M17/M18 liegen so eng, dass sich die Namen überlappen | **bewusst nicht umgesetzt** (betrifft nur die Ordnung der Figma-Datei, nicht das Produkt) | – |

## Prüfung pro Screen

| Screen | Ergebnis |
|---|---|
| M01 Login | Befund 1 → angepasst |
| M02 Registrieren | Befund 1b → angepasst |
| M03 Dashboard | Befund 2 (Sidebar) → angepasst; Implementierung AP 7: Kennzahlen, nächste 5 Abgaben, Module des Semesters wie im Mockup; Notenschnitt als Platzhalter «–», «Widgets anpassen» weggelassen (D40) |
| M04 Abgaben – Liste | Befunde 4, 5 → umgesetzt in AP 6 («x von y Einträgen», Badge «Überfällig»); Status als Button statt Dropdown, Filter Status und Modul; Suche, Typ-Filter, Sortierung und Kanban bleiben Erweiterung (D39) |
| M05 Abgaben – Kanban | Umgesetzt in 10a (16.12., D43, README 4.1.1): drei Spalten mit Zählern, Umschalter «Liste \| Kanban» oben rechts, Karten mit Modul, Prio, Titel, Deadline (Überfällig/Heute), Typ und Knopf mit dem nächsten Status (statt «Weiter →»), Erledigt mit «+ N weitere anzeigen» ab der 6. Karte. Abweichungen: kein Status-Filter im Kanban (die Spalten sind der Status), Suche folgt mit 10b |
| M06 Abgabe erfassen & bearbeiten | Befunde 6, 7 → umgesetzt in AP 6 (Toast nach dem Speichern, Werte in Textfarbe); eigene Seite statt Modal (D26), Löschen in einem eigenen roten Bereich unter dem Formular statt links in der Knopfzeile (wie bei den Modulen), ohne Änderungsprotokoll (US-15, Could) |
| M07 Module | Implementierung AP 5: Karten, Kopfzeile «HS26 · 5 Module · 21 ECTS», Semester-Auswahl, «+ Modul», gestrichelte Karte; «offen · nächste» und Fortschrittsbalken seit AP 7 (D37, D40) |
| M08 Modul-Space | Implementierung AP 8: Kopf, Mini-Kennzahlen, Abgaben des Moduls mit Status-Button und Notiz, «+ Abgabe» mit Vorauswahl; Spalten «Notizen & To-dos» und «Noten», Buttons «Semesterplan importieren» und «Archivieren» bewusst weggelassen (Erweiterungen, D41) |
| M09 Modul erfassen & bearbeiten | Implementierung AP 5 als eigene Seite statt Modal (D26), ohne Import-Kasten (kommt mit der PDF-Erweiterung), Fehler «Kürzel PT existiert in HS26 bereits.» umgesetzt (D37) |
| M10 Kalender | _Ergebnis von Matteo zu ergänzen_ |
| M11 Lernzeit | _Ergebnis von Matteo zu ergänzen_ |
| M12 Noten | _Ergebnis von Matteo zu ergänzen_ |
| M13 Archiv | _Ergebnis von Matteo zu ergänzen_ |
| M14 Löschen bestätigen | Implementierung AP 5 als native `<dialog>` mit der Anzahl der mitgelöschten Abgaben (D30); in AP 6 für Abgaben wiederverwendet (D37, D39) |
| M15 Noten einstellen | _Ergebnis von Matteo zu ergänzen_ |
| M16 Einstellungen | _Ergebnis von Matteo zu ergänzen_ |
| M17 Widgets anpassen | _Ergebnis von Matteo zu ergänzen_ |
| M18 Kalender abonnieren | _Ergebnis von Matteo zu ergänzen_ |
| M19 Leerer Start (neu) | neu erstellt (Befund 3); Implementierung AP 7: Kennzahlen 0, Willkommensbox, Hinweis, gestrichelte Karte «+ Modul hinzufügen» (#16) |
| M20 Noten (neu) | Von Matteo am 23.12. geprüft («bin super zufrieden»), keine Änderungen. Umgesetzt in 10k (D56, README 4.1.4); im Code ergänzt: «Assessment bis» auch hier änderbar |
| M21 Frühere Module nachtragen (neu) | Von Matteo am 23.12. geprüft, keine Änderungen. Umgesetzt in 10k; ohne JavaScript acht Zeilen statt «+ Weiteres Modul» |

## Entscheid: restliche Punkte im Code statt im Mockup

Am 29.11. habe ich entschieden, die verbleibenden Mockup-Punkte nicht mehr in Figma nachzuziehen, sondern direkt bei der Implementierung (Übung 11) umzusetzen ([D22](../../decisions.md)). Grund: Das Mockup ist die Vorlage, die App wird neu gebaut. Was dort ohnehin entsteht (Sidebar als Komponente, aktiver Menüpunkt aus der Route, Meldungen), in Figma zusätzlich zu pflegen, bringt keinen Mehrwert.

| Punkt | Wo im Code |
|---|---|
| Aktiver Menüpunkt pro Seite (2a) | Sidebar-Komponente, aktiver Eintrag aus der aktuellen Route (#37) |
| Icons überall einheitlich, auch hinter Modals (2b) | eine Sidebar-Komponente für alle Seiten (#37) |
| Hintergrund-Kachel hinter den Icons | Icons ohne Hintergrund im Code (#37) |
| Verlinkung M02 → M19 und «+ Modul hinzufügen» → M09 | nach dem Registrieren Weiterleitung aufs Dashboard mit Leer-Zustand, Karte führt zum Modul-Formular (#16) |
| Anzahl «7 von 12 Einträgen» (4) | Abgaben-Liste, Anzahl aus gefilterten Daten (#29) |
| Badge «Überfällig» (5) | Abgaben-Liste, Vergleich Deadline mit heute (#31) |
| Erfolgsmeldung nach dem Speichern (6) | wiederverwendbare Toast-Komponente für alle Formulare (#48, #22) |
| Ausgefüllte Werte nicht grau (7) | Formular-Styles (#22) |

## Gesamtexport nach der Prüfung

Alle 19 Screens nach den Anpassungen: [`../mockup-2026-11-29/`](../mockup-2026-11-29/) (Export vom 29.11.2026). Der Export vom 24.11. bleibt unverändert in [`../mockup/`](../mockup/) als Stand vor der Prüfung.

## Rolle der KI bei dieser Prüfung

- **Claude (Chat, Opus 5.5):** hat beim Vergleich mit den Mockup-Exporten auf mögliche Befunde hingewiesen (Login-Text, Sidebar-Platzhalter, M04, M06, Datei-Ordnung) und erklärt, wie man in Figma Instanzen bearbeitet. Ob und wie ein Befund umgesetzt wird, habe ich entschieden; die Änderungen in Figma habe ich selbst gemacht.
- **Eigene Ideen und Entscheide:** Untertitel bei Login und Registrieren entfernen, dunkleres Rot, gestrichelte Karte «+ Modul hinzufügen» in M19, welche Befunde erst im Code umgesetzt werden.
- **Icons:** Claude hat die Lucide-Icons heruntergeladen, auf 16 px und die Sidebar-Farbe angepasst und als SVG/PNG abgelegt (`icons/`); eingesetzt habe ich sie selbst. Quelle und Lizenz: [sources.md](../../sources.md).
