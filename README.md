# Projektdokumentation - StudyDesk

## Projektübersicht & Zugänge

| Angabe | Inhalt |
|---|---|
| Projekttitel | StudyDesk |
| Verfasser/in | Matteo Rotzer, _[Klasse folgt]_ |
| GitHub-Repository | https://github.com/mat058/study-desk |
| Aktuelle App | https://study-desk-mr.netlify.app |
| Getestete Version | _[Link; Commit/Tag]_ |
| Testzugänge | _[Testkonten je Rolle oder Bereitstellungsweg; andernfalls «Nicht erforderlich»]_ |
| Figma / Referenz-Mockup | Klickbarer Prototyp: https://www.figma.com/proto/XofFCUkretdp9KRkDgiZRn/StudyDesk?page-id=1%3A3&node-id=11-332&starting-point-node-id=11%3A332&scaling=scale-down · Design-Datei: https://www.figma.com/design/XofFCUkretdp9KRkDgiZRn (Seite «2 Mockup»; Seite «1 Wireframes (verbessert)» = Vorstufe) |
| Weitere Artefakte [Optional] | Projektboard: https://github.com/users/mat058/projects/2 |

> **Zugriff:** Stellt sicher, dass alle Dozierenden auf das Repository, die App und die verlinkten Artefakte zugreifen können.

> **Testzugänge:** Verwendet eigens eingerichtete Testkonten mit unkritischen Daten. Bei einem öffentlichen Repository gebt ihr hier nur den vereinbarten Bereitstellungsweg an. Persönliche Passwörter, API-Schlüssel und andere Geheimnisse dürfen nicht im Repository stehen.

<!-- Zentrale Projektlinks ausschliesslich in der Projektübersicht pflegen. Spezifische Nachweise wie Codestellen oder Testprotokolle direkt im jeweiligen Fachkapitel verlinken. -->

## Inhaltsverzeichnis

[Projektübersicht & Zugänge](#projektübersicht--zugänge)

1. [Ausgangslage](#1-ausgangslage)
2. [Lösungsidee](#2-lösungsidee)
3. [Vorgehen & Artefakte](#3-vorgehen--artefakte)
    1. [Understand & Define](#31-understand--define)
    2. [Sketch](#32-sketch)
    3. [Decide](#33-decide)
    4. [Prototype](#34-prototype)
    5. [Validate](#35-validate)
4. [Erweiterungen [Optional]](#4-erweiterungen-optional)
5. [Projektorganisation [Optional]](#5-projektorganisation-optional)
6. [KI-Deklaration](#6-ki-deklaration)
7. [Anhang [Optional]](#7-anhang-optional)

> **Hinweis:** Massgeblich sind die im **Unterricht** und auf **Moodle** kommunizierten Anforderungen.

<!-- Diese Vorlage ist für eine README.md im Repository gedacht. -->

<!-- WICHTIG: Reihenfolge, Nummerierung und Benennung der vorgegebenen Kapitel beibehalten. Als [Optional] gekennzeichnete Abschnitte dürfen entfallen, sofern in den Übungen nichts anderes verlangt wird. Ohne KI-Einsatz dürfen zudem die Unterkapitel 6.1–6.3 entfallen; die ausdrückliche Angabe dazu in Kap. 6 bleibt verpflichtend. Die in Kap. 4 vorgesehenen Einträge für einzelne Erweiterungen sind entsprechend zu ergänzen. -->

## 1. Ausgangslage
Kurz beschreiben, welches Problem adressiert wird und welches Ergebnis angestrebt ist. Wem nützt die Lösung, wer ist beteiligt oder betroffen?
- **Problem:** Studierende erhalten Termine, Abgaben und Leistungsnachweise über viele Kanäle (Moodle, Semesterprogramm-PDFs, E-Mail, Teams). Es gibt keinen vollständigen, verlässlichen Überblick: Die Moodle-Deadline-Ansicht ist unvollständig, Angaben widersprechen sich teilweise zwischen den Kanälen, und mangels Schnittstellen muss alles manuell in eigene Tools (z. B. Apple Erinnerungen, Notion) übertragen und nachgeführt werden. *Beispiel:* Für dieselbe Abgabe stehen in Moodle, im Semesterprogramm und in einer Mail unterschiedliche Daten – man muss jedes Mal nachfragen, welches gilt. Allein das Erfassen zu Semesterbeginn dauert rund eine Woche.
- **Ziele:**
  - Alle Module, Abgaben und Leistungsnachweise eines Semesters an **einem** Ort
  - Auf einen Blick sehen, was als Nächstes fällig ist und welche Wochen intensiv werden
  - Widersprüchliche oder geänderte Termine erkennen statt übersehen
  - Weniger Aufwand fürs Erfassen und Nachführen
- **Primäre Zielgruppe:** Bachelor-Studierende der ZHAW (insbesondere Vollzeitstudierende mit vielen Modulen und Studierende mit Nebenjob), die ihr Semester selbst organisieren.
- **Weitere Stakeholder [Optional]:** Dozierende (pflegen Moodle und Semesterprogramme; Quelle der Termine), Mitstudierende (Austausch über gültige Termine).

Details: [Übung 8 – Understand & Define (PDF)](docs/01-understand/Uebung8_Understand-Define_StudyDesk_Rotzer.pdf)


## 2. Lösungsidee
Beschreibt die Lösungsidee.
StudyDesk ist ein persönlicher Semester-Hub: Module, Leistungsnachweise und Deadlines werden an **einem** Ort erfasst, und das Dashboard zeigt sofort, was als Nächstes dran ist.

- **Kernfunktionalität:** (Details: [Requirements – Epics, User Stories, MoSCoW](docs/01-understand/2026-11-12_requirements.md))
  - *Konto:* Registrieren, an- und abmelden; jede Person sieht nur ihre eigenen Daten.
  - *Module verwalten:* Modul erfassen, bearbeiten, löschen (Name, Kürzel, Semester, ECTS, Dozierende, Farbe); pro Modul ein **Modul-Space** mit allen Infos und Abgaben.
  - *Abgaben verwalten:* Abgabe/Prüfung/Übung mit Modul, Typ, Deadline und Priorität erfassen, bearbeiten, löschen; Status mit einem Klick ändern (offen → in Arbeit → erledigt).
  - *Überblick:* Dashboard mit den nächsten fälligen Abgaben und Schnellbuttons «+ Abgabe» / «+ Modul».
  - *Geplante Ergänzungen (Should/Could):* Filter, Notizen, Fortschritt, Kalenderansicht, Semester-Archiv, PDF-Import von Semesterprogramm und Modulbeschreibung, Noten & Notenpunkte, Lernzeit.
- **Annahmen [Optional]:** (werden im Usability-Test geprüft)
  - Eine Abgabe lässt sich in **unter 30 Sekunden** erfassen – schnell genug, dass Studierende die App wirklich nachführen.
  - Das Dashboard beantwortet die Frage «Was ist jetzt dran?» ohne weiteres Klicken.
  - Ein Modul-Space pro Modul wird als übersichtlicher empfunden als die Suche in den einzelnen Moodle-Kursen.
- **Abgrenzung [Optional]:** Keine direkte Anbindung an Moodle oder andere Hochschulsysteme (keine offene Schnittstelle), keine KI-Erkennung von PDFs (falls Import, dann reine Code-Erkennung), keine Gruppen-/Teilen-Funktionen, keine Push- oder Mail-Benachrichtigungen, keine native Mobile-App (Web-App, responsive).

## 3. Vorgehen & Artefakte
Die Durchführung erfolgt phasenbasiert; dokumentiert die wichtigsten Ergebnisse je Phase.

### 3.1 Understand & Define
- **Zielgruppenverständnis:**
  - *Problemräume:* vier Problemräume gesammelt (fehlender zentraler Überblick, fehlende Schnittstellen, zu viele Apps für den gleichen Zweck, Faszination KI); gewählt wurde «Studium organisieren», weil selbst täglich betroffen und die Zielgruppe für Tests direkt erreichbar ist.
  - *Problemraum-Analyse:* Nutzergruppen (Vollzeit, Vollzeit mit Nebenjob, Teilzeit, Erstsemestrige), heutige Tools mit Schwächen, typischer Ablauf bei einer neuen Abgabe, Bedürfnisse.
  - *How Might We:* (1) Wie könnten wir Studierenden helfen, alle Abgaben und Leistungsnachweise eines Semesters an einem Ort zuverlässig im Blick zu behalten? (2) Wie könnten wir das Erfassen und Nachführen von Terminen so vereinfachen, dass keine Änderung verloren geht und klar ist, welches Datum gilt? (3) Wie könnten wir Studierenden mit Nebenjob helfen, früh zu erkennen, welche Wochen intensiv werden?
  - *Recherche:* Moodle, Apple Erinnerungen/Kalender, Notion-Vorlagen, Studienplaner-Apps (z. B. MyStudyLife), To-do-Apps.
  - *(Proto-)Personas:* [Julian](docs/01-understand/2026-11-10_personas.md#persona-1--julian-der-effiziente-mit-nebenjob) – Vollzeit mit Nebenjob, knappe Zeit, will eine verlässliche Quelle und die Wochen-Auslastung sehen · [Leonie](docs/01-understand/2026-11-10_personas.md#persona-2--leonie-die-erstsemestrige-im-kanal-dschungel) – Erstsemestrige ohne Job, überflutet von Kanälen, braucht sofort «Was ist jetzt dran?».
  - *Requirements (zusätzliche Methode aus Requirements Engineering):* 7 Epics, 35 User Stories mit Akzeptanzkriterien, MoSCoW-Priorisierung und Datenmodell-Entwurf → [Requirements](docs/01-understand/2026-11-12_requirements.md). Die Must- und Should-Stories sind als Issues im [Projektboard](https://github.com/users/mat058/projects/2) erfasst (#16–#34).
  - Vollständige Ausarbeitung: [Antworten Übung 8](docs/01-understand/2026-11-10_antworten-uebung8.md) · [PDF](docs/01-understand/Uebung8_Understand-Define_StudyDesk_Rotzer.pdf)
- **Wesentliche Erkenntnisse:**
  - Es gibt viele Tools, aber jedes deckt nur einen Teil ab – der Überblick entsteht erst im Kopf der Studierenden.
  - Der grösste Aufwand liegt im **Erfassen und Nachführen**, nicht im Anschauen.
  - **Verlässlichkeit** (welches Datum gilt?) ist mindestens so wichtig wie Vollständigkeit.
  - Ohne offene Schnittstellen der Hochschulsysteme muss die Lösung manuelles Erfassen so schnell wie möglich machen und Mehrwert *auf* den erfassten Daten bieten (z. B. Widersprüche, Belastung).

### 3.2 Sketch
- **Variantenüberblick:** Navigation A (Sidebar) vs. B (Topbar) und Abgaben als Liste vs. Kanban; dazu 10 weitere Screens (Login, Registrieren, Abgabe-Formular, Module, Modul-Space, Modul-Formular, Kalender, Lernzeit, Noten, Archiv).
- **Erste Ideen (Crazy 8s, Übung 9):** In der Kleinklasse entstanden acht schnelle Ideenskizzen (Crazy 8s) mit Peer-Voting und eine ausgearbeitete Skizze (Overview + Deadlines-Tabelle). Sie dienten als erster Ideenspeicher; die massgeblichen Varianten für StudyDesk wurden danach separat ausgearbeitet (siehe unten). → [Crazy 8s](docs/02-sketch/uebung9-kleinklasse/2026-11-12_uebung9_crazy8s-kleinklasse.jpg) · [Ausgearbeitete Skizze](docs/02-sketch/uebung9-kleinklasse/2026-11-12_uebung9_skizze-ausgearbeitet-kleinklasse.jpg)
- **Skizzen (iPad, Original):** 11 Seiten von Hand – Login, Navigation/Dashboard, Abgabenliste, Abgaben als Kanban (v2), Modul-Space, Modulliste, Formulare Abgabe und Modul, Kalender, Archiv → [PDF](docs/02-sketch/original/2026-11-19_ipad-skizzen-original.pdf)
- **Skizzen (verbessert, Wireframes):** in Figma als Graustufen-Wireframes nachgebaut und verbessert (14 Screens, inkl. neu Registrieren, Lernzeit, Noten und Navigations-Variante B). Jede Änderung ist im Figma unter dem Screen begründet; Übersicht und Liste der Änderungen: [docs/02-sketch/ai-improved/README.md](docs/02-sketch/ai-improved/README.md)
- **Varianten im Vergleich:**

  | Navigation A – Sidebar | Navigation B – Topbar |
  |---|---|
  | ![Dashboard Variante A](docs/02-sketch/ai-improved/2026-11-19_wf-03-dashboard-variante-a.png) | ![Dashboard Variante B](docs/02-sketch/ai-improved/2026-11-19_wf-04-dashboard-variante-b.png) |
  | **Abgaben – Liste** | **Abgaben – Kanban** |
  | ![Abgaben Liste](docs/02-sketch/ai-improved/2026-11-19_wf-05-abgaben-liste.png) | ![Abgaben Kanban](docs/02-sketch/ai-improved/2026-11-19_wf-06-abgaben-kanban.png) |

  Alle 14 Wireframes als PNG: [docs/02-sketch/ai-improved/](docs/02-sketch/ai-improved/README.md)
- **Eigener Anteil an den Wireframes:** Alle 11 Skizzen habe ich selbst auf dem iPad gezeichnet; das Vorgehen «direkt in Figma statt Zwischenbild» (D15) habe ich freigegeben. Claude hat die Skizzen in Figma nachgebaut und jede Änderung unter dem Screen begründet. Danach habe ich die Varianten verglichen, gewählt und die vorgeschlagenen Vereinfachungen geprüft und bestätigt (D16–D18).
- **Wichtigste Verbesserungen:** fehlende Screens ergänzt (Registrieren, Lernzeit, Noten), einheitliche Aktionen oben rechts, Formulare mit Pflichtfeldern und sichtbarem Fehler-/Erfolgsfeedback, Import ins Modul verschoben, Kalender-Sync realistisch auf .ics-Abo reduziert, Kanban-Statuswechsel per Button statt Drag & Drop.

### 3.3 Decide
- **Gewählte Variante & Begründung:** Navigation **A (Sidebar)** und Abgaben als **Liste + Kanban mit Umschalter**. Kriterien: Platz für 7 Hauptbereiche, Erweiterbarkeit, Orientierung (aktiver Bereich sichtbar), Nutzen für beide Personas, Aufwand. Die Topbar (B) gibt mehr Breite, wird aber mit Menü und Schnellaktionen eng. Liste und Kanban zeigen dieselben Daten: Liste zum Filtern und Sortieren, Kanban für den Stand auf einen Blick. Vereinfachungen: .ics-Abo statt Kalender-Sync, Statuswechsel per Button statt Drag & Drop, Import im Modul. Desktop-first (1280 px). → Entscheide D16–D20 in [docs/decisions.md](docs/decisions.md), alle 12 Designentscheide in der [Abgabe Übung 10](docs/03-decide/uebung10_abgabe.md)
- **End-to-End-Ablauf:** Login → Dashboard («Was ist als Nächstes fällig?») → «+ Abgabe» → Formular speichern → Abgabe erscheint in Liste/Kanban → Status ändern bis «Erledigt» → Fortschritt im Dashboard steigt. Module werden in «Module» angelegt und im Modul-Space gepflegt (Abgaben, Notizen, Noten), am Semesterende archiviert. User Journey Map (SOLL, Persona Leonie): [Abgabe Übung 9, Kap. 6](docs/02-sketch/uebung9-kleinklasse/uebung9_abgabe.md). Workflows als Flowcharts:

  ![Screen-Flow des Prototyps](docs/03-decide/workflows/wf-0-screenflow.png)

  Einzelne Workflows: [Login](docs/03-decide/workflows/wf-1-login.png) · [Abgabe erfassen/bearbeiten/löschen](docs/03-decide/workflows/wf-2-abgabe.png) · [Status ändern](docs/03-decide/workflows/wf-3-status.png) · [Modul anlegen bis archivieren](docs/03-decide/workflows/wf-4-modul.png)
- **Mockup:** klickbar in Figma, 14 Screens + 4 Overlays (Löschen bestätigen, Noten einstellen mit Wunschnote, Widgets anpassen, Kalender abonnieren), Start bei «M01 Login» (Link in der [Projektübersicht](#projektübersicht--zugänge)). Abgabe Übung 10 mit Designentscheiden und durchgespielten Workflows: [PDF](docs/03-decide/Uebung10_UI-Prototyping_StudyDesk_Rotzer.pdf).

  | Dashboard (M03) | Abgaben – Liste (M04) |
  |---|---|
  | ![Dashboard](docs/03-decide/mockup/2026-11-24_m03-dashboard.png) | ![Abgaben Liste](docs/03-decide/mockup/2026-11-24_m04-abgaben-liste.png) |
  | **Abgaben – Kanban (M05)** | **Abgabe-Formular (M06)** |
  | ![Abgaben Kanban](docs/03-decide/mockup/2026-11-24_m05-abgaben-kanban.png) | ![Abgabe-Formular](docs/03-decide/mockup/2026-11-24_m06-abgabe-formular.png) |

  Dashboard beantwortet die Kernfrage nach dem Login; die Abgaben lassen sich oben rechts zwischen Liste und Kanban umschalten; das Formular liegt als Modal über der Liste und ist für Erfassen und Bearbeiten dasselbe. Alle Screens: [docs/03-decide/mockup/](docs/03-decide/mockup/)
- **Eigener Anteil am Mockup (24.11.):** Die Umsetzung in Figma hat Claude nach meinen Vorgaben gemacht (D20). Von mir stammen:
  - Variantenwahl (Sidebar, Liste + Kanban mit Umschalter), Vereinfachungen und Desktop-first (D16–D19) sowie der Auftrag, das Mockup mit KI umzusetzen (D20)
  - **Noten-Overlay M15:** meine Idee, Leistungsnachweise (LN, MEP …) in einem Popup hinzuzufügen und zu löschen und statt des festen Hinweises «Für eine 4 brauchst du …» eine **Wunschnote** zu wählen, aus der die nötige Note berechnet wird
  - **Login/Registrieren:** Vorgabe, die Karte zentriert und ohne Randberührung vor ein Naturbild zu setzen; das **Herbstwald-Foto** habe ich selbst ausgewählt und in Figma eingesetzt
  - **Farbkonzept:** Vorgabe, die Sidebar in einem zum Foto passenden Grün zu gestalten und alle Buttons im selben Grün zu halten
  - **Korrekturen nach dem Durchklicken:** schiefe Tabellenspalten bemängelt (zweimal, bis sie ausgerichtet waren), Prototyp im Browser durchgespielt, Figma-Link freigegeben, alle Frames exportiert
  - Korrektur der KI-Deklaration in der Abgabe (Satz zu Beispieldaten entfernt)
- **Prüfung und eigene Anpassungen (29.11., abgesprochen mit Max Meisterhans):** Weil Übung 10 keine KI-Funktionen vorsieht, habe ich bei Max Meisterhans nachgefragt. Vereinbart ist, dass das KI-Mockup gilt, wenn ich es echt prüfe, selbst anpasse und das dokumentiere. **Dieses Vorgehen ist mit Max Meisterhans abgesprochen (E-Mail vom 25.11.2026, [Beleg](docs/03-decide/2026-11-25_mail-max-ki-mockup-absprache.png)); Mirella Moser wurde am 29.11. informiert.** Ich habe jeden Screen mit meinen Skizzen und D16–D20 verglichen und selbst in Figma angepasst: Fehlermeldung im Login als echter Nutzertext, Login und Registrieren kompakter (Untertitel entfernt), Sidebar mit Icons statt Platzhaltern und ein **neuer Screen M19 «Leerer Start»** für den ersten Login ohne Daten. Weitere Befunde (Anzahl Einträge in M04, Badge «Überfällig», Erfolgsmeldung nach dem Speichern) setze ich direkt in der Implementierung um. Prüftabelle mit Vorher/Nachher: [docs/03-decide/mockup-review/](docs/03-decide/mockup-review/README.md) · Gesamtexport nach der Prüfung (19 Screens): [docs/03-decide/mockup-2026-11-29/](docs/03-decide/mockup-2026-11-29/)

  | M01 Login vorher | M01 Login nachher |
  |---|---|
  | ![Login vorher](docs/03-decide/mockup-review/2026-11-29_01-login-fehlermeldung_vorher.png) | ![Login nachher](docs/03-decide/mockup-review/2026-11-29_01-login-fehlermeldung_nachher.png) |
  | **M19 Leerer Start (neu)** | **Sidebar mit Icons (M03)** |
  | ![M19](docs/03-decide/mockup-review/2026-11-29_03-m19-leerer-start_nachher.png) | ![Sidebar](docs/03-decide/mockup-review/2026-11-29_02-sidebar-icons_nachher.png) |

### 3.4 Prototype

#### 3.4.1. Entwurf (Design)
Beschreibt die Gestaltung und Interaktion.
> **Hinweis:** Hier wird der **Prototyp** beschrieben, nicht das **Mockup**.
- **Informationsarchitektur:** Zwei Bereiche: Login und Registrieren ohne Navigation, alle übrigen Seiten mit einer Sidebar links. Die Sidebar zeigt die Hauptbereiche Dashboard, Abgaben und Module; unten stehen der Name des angemeldeten Users und «Abmelden». Weitere Bereiche (Kalender, Lernzeit, Noten, Archiv, Einstellungen) erscheinen erst, wenn es ihre Seite gibt – keine toten Links (D26, D33). Unterseiten gehören zu ihrem Bereich: Auf `/module/123` ist «Module» markiert.
- **User Interface Design:** _[weitere Screens folgen mit AP 4–7]_
  - *Sidebar (AP 2):* Dunkelgrün wie im Mockup M03, Icons von Lucide ohne Hintergrund-Kachel (Mockup-Befund 2), aktiver Bereich mit Akzentgrün hinterlegt und fett, damit er nicht nur über die Farbe erkennbar ist. Der aktive Bereich stimmt auf jeder Seite (Befund 2a), weil er aus der Adresse abgeleitet wird:

    ![Sidebar auf dem Dashboard](docs/04-prototype/screenshots/2026-11-29_ap2_sidebar-dashboard.png)
    ![Sidebar auf der Seite Module: «Module» ist markiert](docs/04-prototype/screenshots/2026-11-29_ap2_sidebar-module-aktiv.png)
  - *Handy-Breite:* Unter 768 px wird die Sidebar zu einer Kopfzeile mit Menü-Button (links); ein Tipp öffnet das Menü (rechts). Es schliesst nach der Auswahl und mit Escape.

    <p>
      <img src="docs/04-prototype/screenshots/2026-11-29_ap2_sidebar-mobile.png" alt="Handy-Breite: Kopfzeile mit Menü-Button, Menü zu" width="280">
      <img src="docs/04-prototype/screenshots/2026-11-29_ap2_sidebar-mobile-menue-offen.png" alt="Handy-Breite: Menü aufgeklappt" width="280">
    </p>
  - *Login und Registrieren (AP 3):* Weisse Karte zentriert vor dem Herbstwald-Foto wie im Mockup M01/M02, ohne Sidebar. Fehler stehen direkt unter dem Feld (rot, mit Text, nicht nur über die Farbe); Name und E-Mail bleiben nach einem Fehler stehen, Passwortfelder sind immer leer. Bei falschem Login erscheint ein roter Kasten «E-Mail oder Passwort ist falsch.» – dieselbe Meldung, egal ob die E-Mail oder das Passwort nicht stimmt. Nach dem Registrieren ist man gleich angemeldet und landet auf dem Dashboard («Hallo <Vorname>» und ein Leer-Hinweis; die Kennzahlen aus M19 folgen in AP 7). Unter der Navigation stehen der eigene Name und «Abmelden». Bewusst weggelassen: «Passwort vergessen?» aus M01 (keine Funktion dahinter) und die grüne Meldung aus M02 (steht seit AP 4 als Toast, siehe unten).

    ![Login: weisse Karte vor dem Herbstwald-Foto](docs/04-prototype/screenshots/2026-12-01_ap3_login.jpg)
    ![Login nach falscher Eingabe: roter Kasten «E-Mail oder Passwort ist falsch.»](docs/04-prototype/screenshots/2026-12-01_ap3_login-fehler.jpg)
    ![Registrieren mit Feldfehler: Name und E-Mail bleiben stehen, Fehlertext unter dem Passwortfeld](docs/04-prototype/screenshots/2026-12-01_ap3_registrieren-fehler.jpg)
    ![Dashboard direkt nach dem Registrieren: «Hallo Matteo», Name und «Abmelden» unten in der Sidebar](docs/04-prototype/screenshots/2026-12-01_ap3_dashboard-hallo.png)
  - *Rückmeldung nach einer Aktion, Toast (AP 4, D30, D36):* Nach jedem Registrieren, Anmelden und Abmelden erscheint eine kurze Meldung (Desktop unten rechts, Handy oben unter der Kopfzeile) («Konto erstellt – du bist angemeldet.», «Willkommen zurück, <Vorname>.», «Du bist abgemeldet.»); sie behebt die Mockup-Befunde 1b (M02: grüne Meldung nach dem Registrieren) und 6 (M06: keine Rückmeldung nach «Speichern»), für die Abgaben und Module folgt dasselbe in AP 5/6. Zwei Arten: **grün = Erfolg**, verschwindet nach 5 Sekunden; **rot = Fehler** (für Fehler ohne Feld, z. B. «Speichern fehlgeschlagen»), bleibt stehen, bis man auf «×» klickt, weil man ihn nicht verpassen darf. Fehler an einem Feld stehen weiterhin direkt beim Feld. Die Art ist nicht nur über die Farbe erkennbar, sondern auch über Icon (Haken bzw. Ausrufezeichen), Text und Rolle für Screenreader (`role="status"` bzw. `role="alert"`; sicher angesagt werden Live-Regionen nur, wenn sie nachträglich eingefügt werden, ein schon beim Laden vorhandener Toast wird beim Lesen der Seite gefunden – für den Prototyp ausreichend). Der Toast nimmt dem User den Fokus nicht weg; auf dem Desktop sitzt er unten rechts (in AP 4 noch oben rechts, dort verdeckte er in AP 5 «Semester» und «+ Modul», D37), auf dem Handy oben unter der Kopfzeile, damit der Menü-Button frei bleibt. Der Toast sitzt im Root-Layout, damit auch `/login` nach dem Abmelden eine Meldung zeigt.

    ![Toast «Konto erstellt – du bist angemeldet.» auf dem Dashboard (Stand AP 4, damals noch oben rechts)](docs/04-prototype/screenshots/2026-12-01_ap4_konto-erstellt.jpg)
    ![Toast «Du bist abgemeldet.» auf der Login-Seite](docs/04-prototype/screenshots/2026-12-01_ap4_abgemeldet.jpg)
    <img src="docs/04-prototype/screenshots/2026-12-01_ap4_handy-toast.jpg" alt="Handy-Breite: roter Fehler-Toast unter der Kopfzeile, Menü-Button bleibt frei (mit von Hand gesetztem Cookie ausgelöst)" width="280">

    *Bekannte Grenze:* Ohne JavaScript ist der Toast sichtbar, aber Ausblenden und «×» brauchen JavaScript; er verschwindet dann beim nächsten Seitenwechsel. Der echte rote Toast (Speichern fehlgeschlagen) wird mit AP 5 belegt.
  - *Module (AP 5, US-04, US-05, D37):* Die Übersicht `/module` zeigt wie im Mockup M07 Karten mit Farbbalken, Name, «PT · 6 ECTS» und Dozierenden, dazu die Kopfzeile «HS26 · 5 Module · 21 ECTS», die Auswahl des Semesters (Standard: das neueste; «Alle» zeigt alles; die Auswahl ist ein normales GET-Formular und geht auch ohne JavaScript), den Button «+ Modul» und am Ende die gestrichelte Karte «+ Modul hinzufügen». Ohne Module erscheint ein Leer-Zustand mit Button. «Neues Modul» und «Modul bearbeiten» sind eigene Seiten statt eines Modals (D26) mit dem Formular aus M09: Name, Kürzel, Semester (Auswahl: voriges, aktuelles und zwei nächste Semester), ECTS (1–30), Dozierende und sieben Farben als Kreise. Fehler stehen beim Feld, die Eingaben bleiben stehen; das Kürzel muss pro Semester eindeutig sein («Kürzel PT existiert in HS26 bereits.»). Löschen steht rot abgesetzt unter dem Formular; die Rückfrage (M14) nennt die Anzahl der Abgaben, die mit gelöscht werden. Der Modul-Space `/module/[id]` zeigt vorerst nur die Moduldaten. Fremde oder ungültige IDs führen zur Fehlerseite 404. Bewusste Abweichungen vom Mockup: Seite statt Modal, kein Import-Kasten (kommt mit der PDF-Erweiterung), die Zeile «2 offen · nächste 22.11.» und der Fortschrittsbalken kommen mit AP 6.

    ![Modulübersicht mit den fünf Seed-Modulen, HS26 · 5 Module · 21 ECTS](docs/04-prototype/screenshots/2026-12-01_ap5_module-liste.jpg)
    ![Leer-Zustand ohne Module](docs/04-prototype/screenshots/2026-12-01_ap5_module-leer.jpg)
    ![Neues Modul mit Feldfehlern: Name fehlt, ECTS 0; die Eingaben bleiben stehen](docs/04-prototype/screenshots/2026-12-01_ap5_modul-neu-fehler.jpg)
    ![Doppeltes Kürzel: «Kürzel pt existiert in HS26 bereits.»](docs/04-prototype/screenshots/2026-12-01_ap5_modul-neu-doppeltes-kuerzel.jpg)
    ![Modul bearbeiten: vorausgefüllt inkl. Farbe, Löschen rot abgesetzt darunter](docs/04-prototype/screenshots/2026-12-01_ap5_modul-bearbeiten.jpg)
    ![Rückfrage vor dem Löschen](docs/04-prototype/screenshots/2026-12-01_ap5_modul-loeschen-rueckfrage.jpg)
    ![Roter Toast «Modul nicht gefunden – vielleicht wurde es schon gelöscht.», unten rechts](docs/04-prototype/screenshots/2026-12-01_ap5_toast-fehler.jpg)
    ![Vorher: derselbe Toast oben rechts verdeckte «Semester» und «+ Modul»](docs/04-prototype/screenshots/2026-12-01_ap5_toast-fehler_vorher-oben-rechts.jpg)
    ![Modul eines anderen Kontos: Fehlerseite 404 mit Sidebar (US-03, mit zwei Test-Konten geprüft; ein POST auf «löschen» ergibt nur den roten Toast, das Modul bleibt)](docs/04-prototype/screenshots/2026-12-01_ap5_modul-404-fremde-id.jpg)
    ![Gelöschtes Modul: dieselbe Fehlerseite](docs/04-prototype/screenshots/2026-12-01_ap5_modul-404-geloescht.jpg)
    <img src="docs/04-prototype/screenshots/2026-12-01_ap5_module-handy.jpg" alt="Handy-Breite: Modulkarten einspaltig, Semester-Auswahl und «+ Modul» unter dem Titel" width="280">

    *Bekannte Grenzen:* Die Rückfrage öffnet sich per JavaScript; ohne JavaScript lässt sich nicht löschen. Die Kürzel-Prüfung steht in der Action und nicht als Datenbank-Index; zwei gleichzeitige Absendungen könnten theoretisch dasselbe Kürzel anlegen.
  - *Abgaben (AP 6, US-09–US-12, D39):* Der Hauptworkflow. Die Liste `/abgaben` zeigt wie im Mockup M04 Titel (mit Notiz darunter, US-14), Modul-Badge in der Modulfarbe, Typ, Deadline, Priorität, Status und «Bearbeiten». Die Kopfzeile nennt «7 von 12 Einträgen · HS26» (Mockup-Befund 4). Überfällige Abgaben haben ein rotes Datum **und** ein Badge «Überfällig» (Befund 5), Abgaben mit Frist heute ein Badge «Heute»; erledigte Zeilen sind ausgegraut. Der **Status** wechselt mit einem Klick auf den Button in der Zeile («Offen ›» → In Arbeit → Erledigt → Offen), ohne Formular und ohne JavaScript. Bleibt die Zeile im Filter sichtbar, reicht die geänderte Zeile als Rückmeldung; fällt sie heraus (z. B. «Erledigt» im Standardfilter), meldet ein Toast, wo sie jetzt steht. Filter **Modul** und **Status** (Standard «Offen + In Arbeit») stehen in der Adresse und werden mit «Anzeigen» angewendet; findet ein Filter nichts, erscheint «Keine Einträge für diesen Filter» mit «Filter zurücksetzen». «Neue Abgabe» und «Abgabe bearbeiten» sind eigene Seiten mit dem Formular aus M06: Titel, Modul (eigene Module), Typ, Datum und Uhrzeit (Standard 23:59), Priorität und Status als Segment-Buttons, Notiz; eingegebene Werte stehen in normaler Textfarbe (Befund 7), nach dem Speichern erscheint ein Toast (Befund 6). Ohne Module zeigt `/abgaben/neu` einen Hinweis «Zuerst ein Modul anlegen». Löschen mit Rückfrage wie bei den Modulen. Unter 768 px wird jede Zeile zur Karte. Bewusst noch nicht: Suche, Typ-Filter, Sortierung nach Priorität und Kanban (Erweiterung), Änderungsprotokoll (US-15, Could).

    ![Abgaben-Liste mit überfälliger, heutiger und erledigter Abgabe](docs/04-prototype/screenshots/2026-12-01_ap6_abgaben-liste.jpg)
    ![Statuswechsel im Standardfilter: Toast, weil die erledigte Zeile aus der Liste fällt](docs/04-prototype/screenshots/2026-12-01_ap6_statuswechsel-toast.jpg)
    ![Neue Abgabe mit Feldfehlern, die Notiz bleibt stehen](docs/04-prototype/screenshots/2026-12-01_ap6_abgabe-neu-fehler.jpg)
    ![Abgabe bearbeiten, vorausgefüllt inkl. Segment-Buttons](docs/04-prototype/screenshots/2026-12-01_ap6_abgabe-bearbeiten.jpg)
    ![Rückfrage vor dem Löschen einer Abgabe](docs/04-prototype/screenshots/2026-12-01_ap6_abgabe-loeschen-rueckfrage.jpg)
    ![Noch keine Abgaben (mit Modulen)](docs/04-prototype/screenshots/2026-12-01_ap6_abgaben-leer.jpg)
    ![Filter ohne Treffer](docs/04-prototype/screenshots/2026-12-01_ap6_abgaben-filter-leer.jpg)
    ![Modul löschen nennt jetzt die echte Anzahl der Abgaben (D30)](docs/04-prototype/screenshots/2026-12-01_ap6_modul-loeschen-mit-abgaben.jpg)
    <img src="docs/04-prototype/screenshots/2026-12-01_ap6_abgaben-handy.jpg" alt="Handy-Breite: Abgaben als Karten" width="280">
  - *Fehlerseite:* Unbekannte Adressen und später fremde IDs zeigen eine Karte im Stil der App mit dem Weg zurück zum Dashboard. Seit AP 3 erscheint sie für angemeldete User innerhalb der App, also mit Sidebar; ohne Anmeldung führt jede App-Adresse zum Login.

    ![Fehlerseite 404](docs/04-prototype/screenshots/2026-11-29_ap2_fehlerseite-404.png)
    ![Fehlerseite 404 innerhalb der App, mit Sidebar (angemeldet, `/gibtsnicht`)](docs/04-prototype/screenshots/2026-12-01_ap3_404-mit-sidebar.png)
- **Designentscheidungen:** Sidebar statt Navigation oben, weil Studierende oft zwischen Abgaben und Modulen wechseln und die Bereiche so immer sichtbar sind (Mockup M03). Eine Sidebar-Komponente für alle Seiten, damit sie überall gleich aussieht (Befund 2b). Sichtbarer heller Fokusrahmen und ein Link «Zum Inhalt springen» für die Bedienung mit der Tastatur. Login und Registrieren ohne Sidebar, damit vor der Anmeldung nichts auf Bereiche zeigt, die man noch nicht öffnen kann; Felder mit Beschriftung, passendem `autocomplete` (Passwort-Manager) und Fehlertext, den auch Screenreader vorlesen. _[weitere Entscheide folgen]_

#### 3.4.2. Umsetzung (Technik)
Fasst die technische Realisierung zusammen.
- **Technologie-Stack:** SvelteKit 3 (verbindliche Vorgabe). _[Verwendete Bibliotheken ergänzen, falls genutzt.]_
- **Tooling:** Visual Studio Code, Git & GitHub (Repository, Issues, Project Board), MongoDB Atlas (Datenbank, Gratis-Cluster M0), Netlify (Deployment, automatisch bei Push auf `main`), Figma (Mockup). Den Einsatz von KI beschreibt Kapitel **KI-Deklaration**.  
- **Implementierungsplan:** Routen, Komponenten, Datenmodell, Design-Tokens und Arbeitspakete in [docs/04-prototype/implementierungsplan.md](docs/04-prototype/implementierungsplan.md) (Entscheide D24–D26).
- **Vorgehen bei der Implementierung:** _[Wie wurde die Umsetzung schrittweise erarbeitet? Wie wurden Funktionen entwickelt, geprüft und überarbeitet? Bei KI-Unterstützung: Zusammenspiel zwischen eigener Arbeit und KI kurz beschreiben und für Details auf Kap. 6 verweisen.]_
- **Struktur & Komponenten:** Routen in zwei Layout-Gruppen (D26): [`src/routes/(app)/+layout.svelte`](src/routes/(app)/+layout.svelte) zeigt Sidebar und Inhalt, [`src/routes/(auth)/+layout.svelte`](src/routes/(auth)/+layout.svelte) zentriert Login und Registrieren ohne Sidebar (Seiten ab AP 3). Die Klammern erscheinen nicht in der Adresse. [`src/lib/components/Sidebar.svelte`](src/lib/components/Sidebar.svelte) baut die Einträge aus der Liste `NAV_EINTRAEGE` in [`src/lib/navigation.js`](src/lib/navigation.js); welcher Eintrag aktiv ist, entscheidet `istAktiv()` anhand von `page.url.pathname` (`$app/state`) und setzt `aria-current="page"`. [`src/lib/components/Icon.svelte`](src/lib/components/Icon.svelte) enthält die Lucide-Icons als SVG mit `currentColor`. [`src/routes/+error.svelte`](src/routes/+error.svelte) ist die Fehlerseite (404 und andere Fehler), [`src/routes/(app)/+error.svelte`](src/routes/(app)/+error.svelte) dieselbe Karte ([`FehlerKarte.svelte`](src/lib/components/FehlerKarte.svelte)) innerhalb der App mit Sidebar; [`(app)/[...rest]`](src/routes/(app)/[...rest]/+page.server.js) fängt unbekannte Adressen ab.
  - *Anmeldung (AP 3, D25, D34):* [`src/lib/server/auth.js`](src/lib/server/auth.js) hasht Passwörter mit `scrypt` (N = 2^17, Salt pro Passwort, Parameter im Hash), prüft sie mit `timingSafeEqual` und erzeugt zufällige Session-IDs – ohne Datenbankzugriff. [`src/lib/server/session.js`](src/lib/server/session.js) startet und beendet Sessions und setzt das Cookie (`httpOnly`, `secure`, `sameSite=lax`, `path=/`; 30 Tage mit «Angemeldet bleiben», sonst Session-Cookie). [`src/hooks.server.js`](src/hooks.server.js) liest bei jeder Anfrage das Cookie, prüft das Ablaufdatum, setzt `locals.user` und leitet ohne Anmeldung von allen Seiten der Gruppe `(app)` zu `/login` (auch vor Form Actions, die ein Layout nicht schützt); dazu Security-Header gegen Clickjacking. Die Seiten [`/login`](src/routes/(auth)/login/+page.server.js) und [`/registrieren`](src/routes/(auth)/registrieren/+page.server.js) arbeiten mit Form Actions und den Komponenten `AuthKarte`, `Feld`, `Button`, `Meldung`; [`/abmelden`](src/routes/abmelden/+server.js) nimmt nur POST an. _[weitere Komponenten folgen mit AP 7]_
  - *Meldungen nach einer Aktion (AP 4, D30, D36):* [`src/lib/server/flash.js`](src/lib/server/flash.js) schreibt mit `setzeFlash(cookies, art, text)` ein kurzes Cookie `flash` (JSON `{ art, text }`; `httpOnly`, `sameSite=lax`, `path=/`, 60 Sekunden; nur `erfolg` oder `fehler`, Text höchstens 200 Zeichen) und liest es mit `liesFlash(cookies)`: Die Funktion gibt die Meldung zurück und löscht das Cookie sofort, ein kaputtes oder verändertes Cookie ergibt `null`. [`src/routes/+layout.server.js`](src/routes/+layout.server.js) ruft `liesFlash` im `load` auf und gibt `{ flash }` weiter, [`Toast.svelte`](src/lib/components/Toast.svelte) im Root-Layout zeigt es an (Erfolg 5 s, Fehler bis zum Klick, Timer im `$effect`; ob der Toast noch offen ist, steht in `$state`; das Root-Layout baut ihn mit `{#key data.flash}` bei jeder neuen Meldung frisch auf, darum erscheint sie auch nach einem früheren Schliessen wieder, bei normaler Navigation ohne neue Meldung aber nicht). Registrieren, Login und `/abmelden` rufen `setzeFlash` direkt vor dem `redirect` auf; spätere Form Actions (Module, Abgaben) brauchen nur noch diese eine Zeile.
  - *Warum ein Cookie?* Eine Form Action endet mit einer Weiterleitung (Post/Redirect/Get, damit «Neu laden» nicht erneut absendet). Der Browser stellt danach eine neue Anfrage; die Rückgabe der Action gibt es dort nicht mehr. Das Cookie überbrückt die beiden Anfragen: Die Action schreibt es in die Antwort mit der Weiterleitung, der Browser schickt es bei der nächsten Anfrage mit, der `load` liest und löscht es. So erscheint die Meldung genau einmal, auch nach «Neu laden» nicht mehr, und es geht ohne JavaScript, weil der Toast schon im HTML vom Server steckt.
  - *Module (AP 5, D37):* Routen unter [`src/routes/(app)/module/`](src/routes/(app)/module/): `+page` (Übersicht, `load` filtert nach `?semester=`), `neu` (Action `default`), `[id]` (minimaler Space) und `[id]/bearbeiten` (Actions `speichern` und `loeschen`). Reine Logik ohne Datenbank in [`src/lib/module.js`](src/lib/module.js) (`modulStatistik`, `semesterAuswahl`, `waehleSemester`, `istKuerzelFrei`, Texte für Rückfrage und Toast) und [`src/lib/semester.js`](src/lib/semester.js) (`aktuellesSemester`, `semesterOptionen`), beides mit Vitest getestet. Neue Komponenten: `ModulFormular`, `ModulKarte`, `AuswahlFeld`, `LeerZustand` und `Rueckfrage` (native `<dialog>`, in AP 6 für Abgaben wiederverwendbar); `Feld` reicht zusätzliche Attribute (`required`, `min`, `max`) ans Eingabefeld durch. Jede Seite holt ihre Daten nur über `db.js` mit `locals.user.id`.
  - *Abgaben (AP 6, D39):* Routen [`src/routes/(app)/abgaben/`](src/routes/(app)/abgaben/): `+page` (Liste; `load` holt Module und Abgaben je einmal, Filter aus der Adresse; Action `status`), `neu` (Action `default`, `?modul=` wählt ein Modul vor) und `[id]` (Actions `speichern`, `loeschen`). Reine Logik in [`src/lib/abgaben.js`](src/lib/abgaben.js): `naechsterStatus`, `deadlineZustand` (überfällig/heute/offen/erledigt, über `datum.js` in Zürcher Zeit), `waehleStatusFilter`, `waehleModulFilter`, `filtereAbgaben`, `zaehleEintraege`, `filterAdresse`, `bereiteZeileAuf` (nur die Felder für den Browser, keine `userId`), `modulOptionen`. Neue Komponenten: `AbgabenTabelle` (Tabelle, unter 768 px Karten, gleiches Markup), `AbgabeFormular`, `Badge` und `SegmentAuswahl` (Radio-Buttons als Segmente). Dass ein gewähltes Modul dem User gehört, prüft `db.js` (`createDeadline`/`updateDeadline` geben sonst `null`, das Formular zeigt «Bitte ein Modul wählen.»).
  - *Ablauf des Status-Buttons:* Jede Zeile hat ein kleines Formular mit `method="POST"` und `action="?/status"`, darin die ID der Abgabe, der angezeigte Status (`von`) und die aktuellen Filter als versteckte Felder. Die Action liest die Abgabe des Users (`getDeadline` mit `userId`), prüft, ob `von` noch dem gespeicherten Status entspricht, rechnet mit `naechsterStatus` aus dem **gespeicherten** Status den nächsten, speichert ihn (`updateDeadline`), setzt einen Toast nur, wenn die Zeile aus dem Filter fällt (`statusMeldung`), und leitet per `redirect(303)` in dieselbe gefilterte Liste zurück; der `load` zeigt die geänderte Zeile. Der Server übernimmt den neuen Status absichtlich nicht aus dem Formular: So lässt sich kein beliebiger Wert einschleusen. Dank `von` ändert ein Doppelklick oder ein veralteter zweiter Tab nichts.
  - *Ablauf eines Absendens (`/module/neu`):* Der Browser schickt das Formular per POST → die Action liest die Felder (`request.formData()`) → `pruefeModul` prüft und bereinigt sie → `istKuerzelFrei` prüft gegen die eigenen Module → bei einem Fehler antwortet `fail(400, { fehler, werte })` und dieselbe Seite erscheint mit Fehlern und den eingegebenen Werten → sonst speichert `db.createModule` das Modul mit der `userId` → `setzeFlash` legt die Meldung ins Cookie → `redirect(303)` schickt den Browser zur Übersicht (Post/Redirect/Get, «Neu laden» sendet nichts erneut) → der `load` der Übersicht liest die Module, der `load` im Root-Layout liest und löscht das Cookie → der Toast erscheint. Die Prüfung im Browser (`required`, Zahlenfeld) ersetzt die auf dem Server nicht: Ein Formular lässt sich mit Entwicklerwerkzeugen oder einem eigenen Request umgehen, und nur der Server sieht, was wirklich ankommt (deshalb haben die Formulare `novalidate`, damit alle Fehler vom Server kommen und gleich aussehen).
  - *Testdaten (AP 5 und 6, #38):* `scripts/seed.js` legt für ein bestehendes Konto die fünf Module aus dem Mockup M07 an (alle HS26, erfundene Platzhalter-Dozierende) und seit AP 6 zwölf Abgaben wie in M04 mit Daten relativ zu heute (überfällige, heutige, spätere und erledigte); die Daten stehen in `scripts/seed-daten.js` und sind mit Vitest geprüft. Vorhandene Einträge werden übersprungen (Module: Kürzel und Semester; Abgaben: Titel und Modul) und kann mit `--reset` vorher alle Module dieses Kontos samt Abgaben löschen; Aufruf und Regeln in [`scripts/README.md`](scripts/README.md). Der Hook zum Schutz der Umgebungsdatei verhindert, dass Claude Code Skripte mit Zugangsdaten selbst startet; Matteo führt sie im Terminal aus.
  - *Ablauf einer Anmeldung:* Formular → Action prüft die Eingaben (`pruefeLogin`) → `getUserByEmail` → `pruefePasswort` rechnet scrypt mit dem gespeicherten Salt (bei unbekannter E-Mail gegen einen Attrappen-Hash, damit die Antwort gleich lange dauert) → neue zufällige Session-ID, ihr Hash kommt in `sessions`, die ID selbst ins Cookie → Weiterleitung zu `/`. Bei jeder weiteren Anfrage macht der Hook aus dem Cookie wieder den User.
- **Daten & Schnittstellen:** Die Daten liegen in MongoDB Atlas (Collections `users` mit `name`, `email` (klein geschrieben, eindeutig) und `passwordHash`, `sessions` mit dem Hash der Session-ID als `_id`, `userId` und `expiresAt`, `modules`, `deadlines`; Datenbankname aus `DB_NAME`, Standard `studydesk`). Aller Datenbankzugriff steckt in [`src/lib/server/db.js`](src/lib/server/db.js): CRUD für Module und Abgaben, jede Funktion mit der `userId` als erstem Parameter und Filter darauf (US-03). Fremde oder ungültige IDs ergeben `null`, die Seite antwortet dann mit 404. Beim Löschen eines Moduls werden dessen Abgaben mit gelöscht. Die Verbindung wird erst beim ersten Zugriff aufgebaut (`holeDb()`), dort entstehen auch die Indizes (`users.email` eindeutig, `sessions.expiresAt` als TTL). Eingaben prüft [`src/lib/validierung.js`](src/lib/validierung.js) (`{ ok, fehler, werte }`), Datum und Zeit rechnet [`src/lib/datum.js`](src/lib/datum.js) in der Zeitzone `Europe/Zurich`; die festen Auswahllisten stehen in [`src/lib/konstanten.js`](src/lib/konstanten.js). Module werden mit [`src/lib/semester.js`](src/lib/semester.js) zeitlich sortiert (FS27 vor HS26 vor FS26; als Text sortiert stünde HS26 vor FS27). Tests: Vitest (`npm test`) für `validierung.js`, `datum.js`, `semester.js`, `navigation.js` und `db.js` (mit einer Fake-Datenbank im Speicher).
  - *Tests:* `npm test` führt seit AP 6 202 Unit-Tests aus (Vitest; AP 6 brachte 31 für `abgaben.js` (Status-Kreis, Toast nur wenn die Zeile aus dem Filter fällt, Zustand in Zürcher Zeit, Filter, Zähltext, Zeile ohne `userId`), `datum.js` (kurzes Datum, Tage addieren über Monats- und Jahresgrenzen) und die Seed-Daten (gültig nach derselben Validierung wie die App, ohne Duplikate); AP 5 brachte 25 für `semester.js` und `module.js` dazu: Semester an den Grenzen Januar/Februar und Juli/August, Auswahlliste, Statistik, Kürzel-Eindeutigkeit ohne Gross-/Kleinschreibung, Texte, sichere Farbe; AP 4 brachte 12 für `flash.js` dazu: Hin und zurück, Kürzen, ungültige Art oder kaputtes JSON, Optionen des Cookies, Lesen löscht das Cookie, nur einmal lesbar): Validierung (auch Registrieren und Login), Datumsfunktionen in Zürcher Zeit, Semester-Sortierung, `db.js` mit nachgebauter Datenbank (auch Users und Sessions), `navigation.js`, `name.js`, `auth.js` (Hash, Parameter im Hash, Attrappe, Session-ID, Ablauf) und `session.js` mit Fake-Datenbank und Fake-Cookies (abgelaufene Session, gelöschter User, «Angemeldet bleiben»). Formatierung prüft `npm run lint` (Prettier, nur Code; Markdown ausgenommen, #47). Stand nach AP 1 mit 69 Tests, alle grün:

    ![npm test mit 69 grünen Tests](docs/04-prototype/screenshots/2026-11-29_ap1_npm-test.png)
  - *Test gegen die echte Datenbank:* `scripts/pruefe-db.js` prüft `db.js` gegen MongoDB Atlas mit einem Test-User (anlegen, lesen, ändern, fremde `userId` → `null`, ungültige ID → `null`, Modul löschen löscht die Abgabe mit, Aufräumen). Lauf vom 29.11., alle acht Schritte OK:

    ![Prüfskript gegen Atlas: alle Schritte OK](docs/04-prototype/screenshots/2026-11-29_ap1_pruefskript-atlas-ok.png)
  - *Test-User aufräumen:* `scripts/loesche-test-user.js` löscht Test-Konten samt Sessions aus Atlas (Aufruf mit den E-Mail-Adressen als Argumente, Verbindungsdaten aus der lokalen Umgebungsdatei). Es akzeptiert nur Adressen mit `@example.com` oder `@test.com` und gibt nie die Verbindungsdaten aus. Damit wurden am 01.12. `ap3-test` und `ap3-test2` entfernt.
- **Deployment:** Link siehe «Aktuelle App» in der [Projektübersicht](#projektübersicht--zugänge).
- **Besondere Entscheidungen:**
  - *Login selbst gebaut statt Bibliothek (D25, D34):* weniger fremder Code, jeder Schritt erklärbar. Vor dem Merge geprüft mit `/security-check` (kein kritischer Punkt); daraufhin scrypt auf das OWASP-Minimum erhöht (161 ms pro Hash auf dem Entwicklungsrechner, 128 MiB Speicher, passt ins Netlify-Limit von 1024 MB) und Security-Header ergänzt.
  - *Zielkonflikt:* Registrieren meldet «bereits registriert» (US-01), der Login verrät nicht, ob es eine E-Mail gibt (US-02). Bewusst noch nicht umgesetzt: Rate-Limit gegen Durchprobieren ([#55](https://github.com/mat058/study-desk/issues/55)), E-Mail-Bestätigung, «Passwort vergessen».  

### 3.5 Validate

> **Hinweis:** Die Evaluation muss nachvollziehbar dokumentiert sein. Belegt die beschriebenen Beobachtungen und Resultate durch geeignete Nachweise und verlinkt diese im Feld «Nachweise». Die Materialien können im Repository abgelegt oder im Anhang aufgeführt werden. Personenbezogene Angaben sind zu anonymisieren.

- **Getestete Version:** Separat deployt; Link und Commit/Tag siehe «Getestete Version» in der [Projektübersicht](#projektübersicht--zugänge).
- **Ziele der Prüfung:** _[welche Fragen sollen beantwortet werden?]_  
- **Vorgehen:** _[moderiert/unmoderiert; remote/on-site]_  
- **Stichprobe:** _[Mit wem wurde getestet? Profil; Anzahl]_  
- **Aufgaben/Szenarien:** _[Ausformulierte Testaufgaben]_  
- **Kennzahlen & Beobachtungen:** _[z. B. Erfolgsquote, Zeitbedarf, qualitative Findings]_  
- **Nachweise:** _[Verweise auf anonymisierte Testprotokolle, Beobachtungsnotizen, Auswertungstabellen oder andere geeignete Belege für die beschriebenen Beobachtungen und Resultate]_
- **Zusammenfassung der Resultate:** _[Wichtigste Erkenntnisse; 2-4 Sätze]_  
- **Abgeleitete Verbesserungen:** _[Anforderungen, die als nächstes umgesetzt werden sollten, priorisiert, kurz begründet. Umgesetzte Verbesserungen hier kurz beschreiben. Gehen sie über den Mindestumfang hinaus, zusätzlich nach dem Schema in Kap. 4 dokumentieren.]_

## 4. Erweiterungen [Optional]
Dokumentiert hier Erweiterungen über den Mindestumfang hinaus. Ordnet jede Erweiterung einem der beiden Unterkapitel zu und beschreibt sie einzeln.

> **Hinweis zur Bewertung:** Nur dokumentierte Erweiterungen werden bewertet. Für nicht dokumentierte Erweiterungen oder Erweiterungen, deren Beschreibung bzw. Nachweise die folgenden Vorgaben nicht erfüllen, werden keine Punkte vergeben.

> **Verbindliche Struktur:** Jede Erweiterung muss vollständig und exakt nach dem Schema des jeweiligen Unterkapitels beschrieben werden. Alle Felder sind mit unveränderten Bezeichnungen und in der vorgegebenen Reihenfolge auszufüllen. Wiederholt das Schema für jede weitere Erweiterung und nummeriert die Einträge fortlaufend (4.1.2, 4.1.3 bzw. 4.2.2, 4.2.3). Zusätzliche Erläuterungen innerhalb der Felder sind möglich.

> **Erforderliche Nachweise:** Fügt zu jeder Erweiterung nach Möglichkeit mindestens einen aussagekräftigen Screenshot mit kurzer Erläuterung ein. Falls ein Screenshot nicht sinnvoll möglich ist, begründet dies kurz im Feld «Nachweise» und gebt einen anderen geeigneten Nachweis an. Bei Erweiterungen mit Code sind zusätzlich die relevanten Codestellen zu referenzieren, beispielsweise durch Links auf Dateien und die betreffenden Funktionen oder Zeilenbereiche.

### 4.1 Software-Erweiterungen
Hierzu gehören zusätzliche Funktionen und technische Verbesserungen am Prototyp.

#### 4.1.1 [Titel der Erweiterung]
- **Beschreibung & Nutzen:** _[Was wurde erweitert und welchen Mehrwert bietet es?]_
- **Abgrenzung zum Mindestumfang:** _[Was geht konkret über die verbindlichen Anforderungen hinaus?]_
- **Umsetzung:** _[Wie und wo wurde die Erweiterung umgesetzt?]_
- **Nachweise:** _[Screenshot(s) mit Erläuterung; Referenzen auf die relevanten Codestellen; gegebenenfalls weitere Belege]_
- **Bezug zur Evaluation:** _[Wurde die Erweiterung aus der Evaluation abgeleitet? Falls ja: auf die betreffende Beobachtung bzw. das Issue verweisen. Andernfalls: «Nein».]_

### 4.2 Weitere Erweiterungen
Hierzu gehören beispielsweise zusätzliche Methoden, Planungs- und Analyseartefakte, Verbesserungen der Projektorganisation oder Anpassungen eines KI-Agenten-Workflows.

#### 4.2.1 Requirements Engineering: Epics, User Stories, MoSCoW
- **Beschreibung & Nutzen:** Aus Personas und Problemanalyse wurden 7 Epics und 35 User Stories mit prüfbaren Akzeptanzkriterien abgeleitet, nach MoSCoW priorisiert und daraus ein Datenmodell-Entwurf erstellt. Nutzen: klarer, begründeter Umfang (was ist Mindestumfang, was Erweiterung), direkt testbare Kriterien für den Usability-Test und eine Grundlage für das Issue-Management.
- **Abgrenzung zum Mindestumfang:** Der Unterricht verlangt Problemverständnis, Personas und Ideenfindung; User Stories mit Akzeptanzkriterien, MoSCoW-Priorisierung und Datenmodell stammen aus dem Modul Requirements Engineering und gehen darüber hinaus.
- **Umsetzung:** Epics im Frage-Antwort-Verfahren erarbeitet (Entscheide in Abschnitt 1.1 der Requirements), Machbarkeit des PDF-Imports anhand echter ZHAW-Semesterprogramme geprüft, Stories mit Personas verknüpft, Must- und Should-Stories als GitHub-Issues (#16–#34) mit Akzeptanzkriterien als Checklisten angelegt.
- **Nachweise:** [Requirements-Dokument](docs/01-understand/2026-11-12_requirements.md) · Issues #16–#34 im [Projektboard](https://github.com/users/mat058/projects/2) · Screenshot [Board mit Feature-Issues](docs/organisation/2026-11-18_board-status-spalten.png): Die aus den Epics abgeleiteten Issues liegen nach Priorität in «Ideen» (Could, z. B. #40–#45) und «Backlog» (Must/Should), die RE-Arbeit selbst (#6) ist erledigt.
- **Bezug zur Evaluation:** Nein (vorgelagert). Die Akzeptanzkriterien und Annahmen (z. B. «Abgabe erfassen < 30 Sekunden») dienen als Grundlage für die Testaufgaben in Kap. 3.5.

#### 4.2.2 KI-Agenten-Workflow (Claude) mit versionierter Konfiguration
- **Beschreibung & Nutzen:** Für das Projekt wurde ein eigener, im Repository versionierter Arbeitsablauf mit dem KI-Agenten Claude aufgebaut: Projektkontext und Regeln in [CLAUDE.md](CLAUDE.md), eigene Slash-Commands in [.claude/commands/](.claude/commands/), Modell-Einstellung `opusplan` in [.claude/settings.json](.claude/settings.json), Prompt-Rezepte in [docs/prompts/](docs/prompts/), feste Aufgabenteilung zwischen Claude-Chat und Claude Code sowie ein lückenloses [KI-Log](docs/ai-log.md). Nutzen: Der Agent kennt Ziel, Stack und Konventionen in jeder Session, führt die Dokumentation nach jedem Schritt selbst nach, hält Grenzen ein (keine Secrets, kein Push/Deploy ohne Freigabe) und der KI-Einsatz bleibt jederzeit nachvollziehbar.
- **Abgrenzung zum Mindestumfang:** Verlangt sind der Einsatz von KI und dessen Deklaration (Kap. 6). Darüber hinaus gehen die projektspezifische Agenten-Konfiguration (Kontextdatei, Commands, Modell-Routing Opus/Sonnet, definierte Kontextquellen) und die versionierten Prompt-Rezepte; die Aufgabenstellung nennt die «Anpassung eines KI-Agenten-Workflows» ausdrücklich als Erweiterung.
- **Umsetzung:**
  - *Kontext & Regeln:* `CLAUDE.md` enthält Projektziel, Pflicht-Anforderungen, Code-Konventionen (DB-Zugriff nur in `db.js`, Form Actions, Runes), Git-Regeln, Doku-Regeln mit festem Antwortformat («⚡ JETZT WICHTIG»: Screenshot, README-Kapitel, KI-Log, Entscheid, Commit, Verbesserung, Fehlendes) und Grenzen für den Agenten.
  - *Commands:* `/doku-check` (Stand gegen Bewertungsraster prüfen, priorisiert 🔴/🟡/🟢), `/erweiterung` (Erweiterung exakt nach Schema Kap. 4 dokumentieren), `/session-end` (Session zusammenfassen, KI-Log, Screenshots, Entscheide, Commit-Nachricht), `/security-check` (Sicherheitsprüfung nach Checkliste für SvelteKit + MongoDB: Secrets, Passwort-Hashing, Session-Cookies, Zugriff nur auf eigene Daten, Eingabevalidierung/NoSQL-Injection, XSS, CSRF, Abhängigkeiten – nur berichten, nichts ändern).
  - *Modellwahl:* Claude Code mit `opusplan`: im Plan-Modus Opus (Analyse, Architektur, Plan), bei der Umsetzung Sonnet (Code nach freigegebenem Plan); Ausnahmen für schwierige Bugs (Opus) und Security-Check (Plan-Modus) – Begründung in [decisions.md](docs/decisions.md) D21 und Kap. 6.1.
  - *Hooks (29.11.):* In `.claude/settings.json` sind zwei Hooks hinterlegt. `schutz-env.sh` (vor jedem Lese-, Schreib- und Shell-Aufruf) blockiert jeden Zugriff des Agents auf `.env`; `format-und-test.sh` (nach jeder Dateiänderung) formatiert die Datei mit Prettier und lässt bei Änderungen an der Logik in `src/lib` die Tests laufen – Fehler gehen direkt an den Agent zurück. Zusätzlich ist `.env` über `permissions.deny` gesperrt. Grund: Regeln in `CLAUDE.md` sind Bitten, Hooks werden technisch durchgesetzt.
  - *Review-Subagent (29.11.):* `.claude/agents/pr-reviewer.md` prüft jedes fertige Arbeitspaket vor dem Pull Request gegen Akzeptanzkriterien, `CLAUDE.md` und den Implementierungsplan, führt Lint, Tests und Build aus und stellt drei Verständnisfragen. Er hat nur Lese- und Shell-Rechte und läuft mit Opus, weil er unabhängig vom umsetzenden Modell (Sonnet) urteilen soll.
  - *Aufgabenteilung:* Chat = planen, entscheiden, Phasen Understand bis Decide, Figma, Übungsabgaben; Claude Code = Implementierung pro Issue auf `feat/`-Branch mit Pull Request; Übergabe über GitHub-Issues und Repo-Doku.
  - *Kontextquellen:* Kursunterlagen (Folien, Bewertungsraster, README-Vorlage), Repo, Projektboard; Anbindungen über MCP (Figma, Notion) und `gh` CLI.
- **Nachweise:** [CLAUDE.md](CLAUDE.md) · [.claude/commands/doku-check.md](.claude/commands/doku-check.md), [erweiterung.md](.claude/commands/erweiterung.md), [session-end.md](.claude/commands/session-end.md), [security-check.md](.claude/commands/security-check.md) · [.claude/settings.json](.claude/settings.json) · [.claude/hooks/](.claude/hooks/) · [.claude/agents/pr-reviewer.md](.claude/agents/pr-reviewer.md) · [AGENTS.md](AGENTS.md) · [KI-Einsatz-Notizen](docs/ki-einsatz.md) · [docs/prompts/](docs/prompts/) · [KI-Log](docs/ai-log.md) (jede Session mit Tool/Modell, Aufgabe, eigener Prüfung) · Hook-Test vom 29.11.: Der Agent sollte `ls -la .env` ausführen (zeigt keinen Inhalt); der Hook `schutz-env.sh` stoppt den Befehl vor der Ausführung, im Bild als «Blockiert» markiert, darunter die Meldung des Hooks: ![Hook blockiert den Zugriff auf .env](docs/extensions/2026-11-29_hook-env-blockiert.png) · _[Screenshot folgt: Ausgabe von `/doku-check` in Claude Code → `docs/extensions/JJJJ-MM-TT_agent-doku-check.png`; Modellwahl `/model` mit «opusplan» → `docs/extensions/JJJJ-MM-TT_agent-opusplan.png`]_ · `/security-check` zu AP 3 (29.11., Opus 5.5): kein kritischer Punkt; zwei Befunde (scrypt-Kosten, fehlende Security-Header) vor dem Pull Request behoben, das Rate-Limit als Issue #55 eingeplant: ![Ausgabe von /security-check zu AP 3](docs/extensions/2026-11-29_security-check.png) · Review-Subagent `pr-reviewer` zu AP 2 (29.11.): Zusammenfassung des Reviews in Claude Code – Urteil «erst nachbessern» und die übernommenen Befunde, die vor dem Merge eingearbeitet wurden (vollständiger Bericht in Rezept 02): ![Zusammenfassung des Reviews zu AP 2 in Claude Code](docs/extensions/2026-11-29_pr-reviewer.png)
- **Bezug zur Evaluation:** Nein.

#### 4.2.3 Projektorganisation: Issue-Management, Board und Commit-Praxis
- **Beschreibung & Nutzen:** Das Projekt wird vollständig über GitHub organisiert: ein Issue pro Arbeitspaket bzw. User Story mit Akzeptanzkriterien als Checkliste (Issue-Vorlage), Meilensteine je Phase, Labels, Kanban-Board mit fünf Status-Spalten, Conventional Commits auf Deutsch mit Issue-Referenz, Feature-Branches mit Pull Request und eine nach Phasen geordnete Ablage aller Artefakte. Nutzen: Der Projektstand ist jederzeit sichtbar, jede Änderung ist einem Issue zugeordnet und die Historie bleibt nachvollziehbar (Details in [Kap. 5](#5-projektorganisation-optional)).
- **Abgrenzung zum Mindestumfang:** Verlangt ist ein GitHub-Repository mit Code und Dokumentation. Darüber hinaus gehen das systematische Issue-Management (Vorlage, Akzeptanzkriterien, Labels, Meilensteine), das Board mit Status-Workflow, die verbindliche Commit-Konvention mit Issue-Bezug und das Branch-/PR-Vorgehen.
- **Umsetzung:** Setup-Skript für Labels, Meilensteine und Issues ([scripts/](scripts/)); Issue-Vorlage [.github/ISSUE_TEMPLATE/feature.md](.github/ISSUE_TEMPLATE/feature.md) mit Doku-Checkliste (Screenshot, README, KI-Log); Board-Spalten 💡 Ideen · 📋 Backlog · 🎯 Als Nächstes · In Arbeit · Erledigt; Commit-Regel und Branch-Vorgehen in [CLAUDE.md](CLAUDE.md); Entscheide zentral in [decisions.md](docs/decisions.md); Artefakte in `docs/01-understand` bis `docs/05-validate`. Netlify baut für jeden Pull Request automatisch eine Deploy-Preview mit eigener Adresse (für [PR #53](https://github.com/mat058/study-desk/pull/53): `deploy-preview-53--study-desk-mr.netlify.app`); so lässt sich jede Änderung online prüfen, bevor sie mit dem Merge auf `main` live geht. Gemergt wird erst, wenn die Deploy-Preview erfolgreich ist (D32).
- **Nachweise:** [Board mit Status-Spalten](docs/organisation/2026-11-18_board-status-spalten.png) (Issues nach Priorität und Stand verteilt) · [Issue-Liste](docs/organisation/2026-11-10_github-issues.png) · [Projektboard live](https://github.com/users/mat058/projects/2) · [Commit-Historie](https://github.com/mat058/study-desk/commits/main) · [Pull Request #53 mit Netlify-Deploy-Preview](https://github.com/mat058/study-desk/pull/53) · _[Screenshot folgt: Commit-Historie mit Conventional Commits → `docs/organisation/JJJJ-MM-TT_commit-historie.png`; erster Pull Request → `docs/organisation/JJJJ-MM-TT_pull-request.png`]_
- **Bezug zur Evaluation:** Nein (vorgelagert). Findings aus dem Usability-Test werden als eigene Issues mit Label `usability` erfasst und so bis zur Umsetzung verfolgt.

## 5. Projektorganisation [Optional]

> **Hinweis:** Verbesserungen der Projektorganisation, für die Erweiterungspunkte beansprucht werden, müssen nach dem Schema in Kap. 4.2 dokumentiert werden. Verweist dort bei Bedarf auf die Beschreibung in diesem Kapitel, um Wiederholungen zu vermeiden.

Beispiele:
- **Repository & Struktur:** Repository-Link siehe [Projektübersicht](#projektübersicht--zugänge). Code in `src/` (DB-Zugriff zentral in `src/lib/server/db.js`), alle Artefakte nach Phasen in `docs/` ([Übersicht](docs/README.md)), Entscheide in [decisions.md](docs/decisions.md), KI-Einsatz in [ai-log.md](docs/ai-log.md), Quellen in [sources.md](docs/sources.md).
- **Issue-Management:** Ein Issue pro Arbeitspaket bzw. User Story, mit Akzeptanzkriterien als Checkliste. Meilensteine je Phase (0 Setup bis 6 Abgabe), Labels (z. B. `feature`, `bug`, `refactor`, `idea`, `prio: must/should`, `artefakt`, `docs`, `usability`, `erweiterung`), Project Board als Kanban mit den Spalten 💡 Ideen · 📋 Backlog · 🎯 Als Nächstes · In Arbeit · Erledigt (Could-Stories/Erweiterungen starten in «Ideen», geschlossene Issues wandern automatisch nach «Erledigt»). Nachweis: [Board mit Status-Spalten](docs/organisation/2026-11-18_board-status-spalten.png). Findings aus dem Usability-Test werden als eigene Issues erfasst.
- **Commit-Praxis:** Kleine Commits mit einem Thema, Conventional Commits auf Deutsch (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`) mit Issue-Referenz (z. B. `#16`); Features auf Branches `feat/<name>`, Merge per Pull Request.
- **Als Erweiterung dokumentiert:** siehe [4.2.3](#423-projektorganisation-issue-management-board-und-commit-praxis).

## 6. KI-Deklaration
Die folgende Deklaration ist verpflichtend und beschreibt den Einsatz von KI im Projekt.

> **Hinweis:** Dokumentiert den KI-Einsatz im gesamten Projekt, einschliesslich der Implementierung und eines allfälligen Einsatzes von KI-Agenten (Agentic Coding). Beschreibt die tatsächlich praktizierte Arbeitsweise. Falls keine KI eingesetzt wurde, gebt dies ausdrücklich an; die Unterkapitel 6.1–6.3 können dann entfallen.

### 6.1 KI-Tools
- **Eingesetzte Tools**:
  - **Claude (Anthropic), Desktop-App (Chat/Cowork)** mit Dateizugriff auf Repository und Kursordner. Modell: **Claude Opus 5.5** (`claude-opus-5-5`) in fast allen Sessions; am 24.11. (Mockup in Figma) **Claude Fable 5.2** (`claude-fable-5-2`).
  - **Claude Code (Desktop-App, im Repository)**: bisher mit Opus 5.5 für Organisationsaufgaben (Board, Setup-Check); für die Implementierung mit Modell-Einstellung **`opusplan`** (Plan-Modus mit Opus, Umsetzung mit Sonnet), festgelegt in [.claude/settings.json](.claude/settings.json).
  - **Anbindungen (MCP/Connectors):** Figma (Wireframes, Mockup, Verlinkung des Prototyps), Notion (persönliche Projektdoku), GitHub über `gh` CLI.
  - **Skills und Commands:** Skill `/adopt-project` (Repo gegen persönlichen Setup-Standard prüfen, 19.11.), Projekt-Commands `/doku-check`, `/erweiterung`, `/session-end`, `/security-check` ([.claude/commands/](.claude/commands/)). Welcher Skill wann eingesetzt wurde, steht pro Session im [KI-Log](docs/ai-log.md).
  - **Modellregel für Claude Code ([D29](docs/decisions.md), 29.11.):** Haiku 5.5 für einfache Syntax-Fragen, Regex und Boilerplate; Sonnet 5.5 für normales Coding, klar abgegrenzte Bugs, Unit-Tests, Terminal-Arbeit und Erklärungen; Opus 5.5 für Architektur, Bugs über mehrere Dateien, Security-Review, wichtige Code-Reviews, Teststrategie und grössere Refactorings; Fable 5.2 nur für die härtesten Bugs und lange autonome Läufe, nicht für Security. Faustregeln: mit Sonnet starten und bei Hängern zu Opus wechseln; Standard ist `opusplan`. Anwendung im Projekt und jeder Modellwechsel mit Grund: [docs/ki-einsatz.md](docs/ki-einsatz.md).
  - **Modellwahl (Begründung, [D21](docs/decisions.md)):** Opus für Planung, Analyse und Texte (Understand bis Decide, Doku), weil dort Bewertungsraster, Personas, Requirements und Entscheide zusammen gedacht werden müssen und Fehler später teuer sind. Sonnet für die Umsetzung eines bereits freigegebenen Plans, weil es schneller ist, weniger Nutzungskontingent verbraucht und für klar umrissene Code-Aufgaben ausreicht. `opusplan` verbindet beides automatisch; Opus wird nur im Plan-Modus (Shift+Tab bzw. `/plan`) verwendet. Ausnahmen: Ein Bug, den Sonnet nach zwei Versuchen nicht löst, wird mit Opus diagnostiziert (`/model opus`); vor dem Merge von Login/Auth läuft `/security-check` im Plan-Modus. Fable 5.2 ist bewusst nicht Standard (mehrfache Kosten, bei Security-Themen teils Umschaltung auf ein älteres Modell durch Schutzfilter) und wird höchstens einmal als zweite Meinung zur Sicherheit eingesetzt. Fable 5.2 am 24.11. (Mockup in Figma) und am 29.11. (Vorbereitung der Implementierung im Chat): bewusster Test des stärksten Modells nach dem Wechsel auf den Claude-Max-Plan, um es mit Opus und mit Erfahrungen aus anderen eigenen Projekten zu vergleichen; nicht für Code und nicht für Security. Ab 29.11., 20:46 wieder Opus 5.5 im Chat.
- **Zweck & Umfang**: KI wurde in allen bisherigen Phasen eingesetzt, vor allem für Struktur, Formulierung und Umsetzung nach Vorgaben:
  - *Setup:* Schritt-für-Schritt-Anleitungen (lokales Setup, GitHub, MongoDB Atlas, Netlify), Fehleranalyse, Projektgerüst und GitHub-Setup-Skript.
  - *Understand/Define:* Fragenkataloge (Übung 8, Personas), sprachliche Überarbeitung der eigenen Rohantworten, Personas als Steckbriefe, Ausformulierung der User Stories mit Akzeptanzkriterien, MoSCoW und Datenmodell-Entwurf aus den gemeinsam erarbeiteten Epics.
  - *Sketch/Decide:* Nachbau und Verbesserung der eigenen iPad-Skizzen als Wireframes in Figma, Aufbau und Verlinkung des Mockups (Variante nach eigener Wahl), Flowcharts, Abgabe-PDFs der Übungen.
  - *Dokumentation & Organisation:* README und `docs/` werden von der KI formuliert und nach jedem Schritt nachgeführt; Board-Struktur, Labels, Befehle für Issues.
  - *Code:* bisher nur Grundgerüst; die Implementierung erfolgt mit Claude Code (wird ergänzt).
  - Ganz oder teilweise KI-unterstützt sind damit die meisten Texte in README und `docs/`, die Wireframes und das Mockup in Figma sowie Skripte und Konfiguration. Die genaue Zuordnung pro Session steht im [KI-Log](docs/ai-log.md).
- **Eigene Leistung (Abgrenzung):** Thema, Name und alle inhaltlichen Entscheide ([D1–D20](docs/decisions.md)); Rohantworten Übung 8 ([Original](docs/01-understand/2026-11-10_antworten-uebung8_original.md)); Personas vollständig selbst geschrieben ([Original](docs/01-understand/2026-11-10_personas_original.md)); Entscheide zu den Epics; Crazy 8s und alle Skizzen (Papier und iPad); Wahl der Variante und der Vereinfachungen; eigene Ideen und Vorgaben im Mockup (Notenrechner mit Wunschnote M15, zentrierte Login-Karte vor Naturbild, Farbkonzept Waldgrün, Korrekturen nach dem Durchklicken); Wahl des Login-Hintergrunds; Prüfung des Mockups mit eigenen Anpassungen in Figma und neuem Screen M19 (29.11., abgesprochen mit Max Meisterhans); Issues und Meilensteine selbst angelegt; Setup, Deploys, Commits und Pushes selbst ausgeführt; Prüfung und Freigabe aller KI-Ergebnisse.

### 6.2 Vorgehen mit KI
- **Arbeitsablauf & Aufgabenverteilung:** Matteo liefert Inhalte und Entwürfe (Rohantworten, Skizzen, Ideen), trifft alle Entscheide, schreibt die Issues, committet, pusht und deployt selbst. Die KI strukturiert, formuliert, setzt um und führt die Doku nach. Aufteilung der Werkzeuge: Claude-Chat für Planung, Entscheide, Phasen Understand bis Decide, Figma, Übungsabgaben und Notion; Claude Code für die Implementierung pro Issue auf einem `feat/`-Branch mit Pull Request. Handlungsspielraum der Agenten: Dateien im Repository lesen und schreiben, Doku selbst nachführen, Befehle lokal ausführen; ausgeschlossen sind Secrets, `git push` und Deploys ohne Freigabe ([CLAUDE.md](CLAUDE.md), «Grenzen für den Agenten»). Eingegriffen wurde z. B., als ein KI-Entwurf der Personas verworfen wurde (10.11.), ein vorgeschlagenes Duplikat-Issue gestrichen wurde (18.11.), vom Setup-Check nur ein Punkt freigegeben wurde (19.11.) und nach dem Durchklicken des Mockups Layout und Farben angepasst wurden (24.11.).
- **Prompt-Vorgehen & Kontext:** Dauerhafter Kontext liegt in `CLAUDE.md` und einer Statusnotiz; die Kursunterlagen (Folien, Bewertungsraster, README-Vorlage) sind direkt angebunden, damit sich die KI auf die Vorgaben stützt statt zu raten. Aufträge nennen Ziel, Bezug (Übung, Issue, Kapitel) und erwartetes Ergebnis. Bei inhaltlichen Fragen wird im Frage-Antwort-Verfahren gearbeitet: Die KI stellt Fragen, Matteo antwortet, die KI strukturiert (z. B. Epics, Personas). Grundsatz: zuerst eigener Entwurf, dann Verbesserung durch die KI. Beispiel: «Hier sind meine iPad-Skizzen – bau sie in Figma als Wireframes nach und begründe jede Änderung.» Für Claude Code werden Aufträge als Prompt-Rezepte in [docs/prompts/](docs/prompts/) versioniert.
- **Konfiguration & Werkzeuge:** Projektspezifische Agenten-Anweisungen in [CLAUDE.md](CLAUDE.md) (Projektkontext, Code-Konventionen, Git- und Doku-Regeln, Grenzen wie «keine Secrets, kein Push ohne Bestätigung»); Modell-Einstellung `opusplan` in [.claude/settings.json](.claude/settings.json); wiederverwendbare Befehle in [.claude/commands/](.claude/commands/) (`doku-check`, `erweiterung`, `session-end`, `security-check`); Prompt-Rezepte in [docs/prompts/](docs/prompts/); Anbindungen an Figma und Notion über MCP, GitHub über `gh`. Jede KI-Session wird in [ai-log.md](docs/ai-log.md) protokolliert. Ausführlich als Erweiterung in [4.2.2](#422-ki-agenten-workflow-claude-mit-versionierter-konfiguration).
- **Prüfung & Überarbeitung:** Alle KI-Texte werden gelesen, korrigiert und freigegeben; Originale eigener Texte bleiben als `*_original.md` erhalten, damit die eigene Leistung belegbar ist. Inhalte werden gegen Kursunterlagen und Bewertungsraster geprüft (`/doku-check`). Das Mockup wurde im Browser durchgeklickt; eine Auswertung aller Klickziele fand drei fehlerhafte Verknüpfungen, die korrigiert wurden. Am 29.11. habe ich das Mockup nach Absprache mit Max Meisterhans Screen für Screen geprüft und die Befunde selbst in Figma angepasst ([Prüfprotokoll](docs/03-decide/mockup-review/README.md)). Fremde Inhalte nur mit Quelle und Lizenz ([sources.md](docs/sources.md)), Bilder nur lizenzfrei; keine Secrets in Repo oder Screenshots. Code wird per Pull Request geprüft und mit Tests abgesichert (Vitest, #46) – wird bei der Implementierung ergänzt.

### 6.3 Reflexion
_Zwischenstand 25.11., wird am Projektende ergänzt._ **Nutzen:** Die KI beschleunigt Struktur, Formulierung und Dokumentation stark; das Figma-Mockup mit Verlinkung entstand in einem Bruchteil der Zeit, und die Doku bleibt durch die festen Regeln laufend aktuell. **Grenzen:** Die KI kennt nur die Unterlagen, die sie sieht; Widersprüche zwischen Übung und Projektvorgaben (z. B. «keine KI-Funktionen» in Übung 10, D20) muss Matteo selbst klären. Technische Grenzen gab es z. B. beim Bild-Upload in Figma. **Risiken & Qualitätssicherung:** Viel KI-Text kann die eigene Leistung verdecken – deshalb Originale aufbewahren, Entscheide selbst treffen und jede Session im KI-Log mit eigener Prüfung festhalten. Fehler und erfundene Details werden durch Abgleich mit Kursunterlagen, Durchklicken und (ab der Implementierung) Code-Review und Tests abgefangen.

## 7. Anhang [Optional]

> **Hinweis zu Quellen und Urheberrecht:** Bei Verwendung fremder Inhalte (z. B. Code, Texte, Bilder, Icons, Vorlagen oder Modelle) sind die Quellen und die geltenden Lizenzen bzw. Nutzungsbedingungen anzugeben und einzuhalten. Diese Angaben sind verpflichtend, auch wenn der Anhang weggelassen wird. Sie können alternativ an den betreffenden Stellen der Dokumentation oder in einer verlinkten Quellenübersicht im Repository stehen. Erforderliche Hinweise direkt im Code oder bei verwendeten Inhalten bleiben zusätzlich bestehen.

Beispiele:
- **Quellen:** siehe [Quellen & Lizenzen](docs/sources.md)
- **Testskript & Materialien:** _[Link/Datei]_  
- **Rohdaten/Auswertung:** _[Link/Datei]_  

