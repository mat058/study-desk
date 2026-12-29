# Auswertung Usability-Kurztest Kleinklasse SW14 (16.12.2026)

> Erste, **formative** Testrunde (Übung «Usability Evaluation», SW14). Grundlage für README Kap. 3.5 und für den ausführlichen Test später.
> Ausgewertet mit Claude (Chat, Opus 5.5) am 16.12.2026 aus Matteos Protokollen; die Protokolle selbst sind unverändert. Einschätzungen und Vermutungen des Testleiters sind als solche gekennzeichnet.

**Inhalt:** [1 Zusammenfassung](#1-zusammenfassung) · [2 Testaufbau](#2-testaufbau) · [3 Kennzahlen](#3-kennzahlen) · [4 Antworten auf die Fragestellungen](#4-antworten-auf-die-fragestellungen) · [5 Issue Map](#5-issue-map) · [6 Usability-Probleme im Detail](#6-usability-probleme-im-detail) · [7 Abgeleitete Verbesserungen](#7-abgeleitete-verbesserungen) · [8 Grenzen](#8-grenzen-dieses-kurztests) · [9 Lehren für den ausführlichen Test](#9-lehren-für-den-ausführlichen-test)

---

## 1 Zusammenfassung

Beide Testpersonen haben die Kern-Workflows (Zugang, Fach erfassen, Termine erfassen, Stand ändern) **ohne Hilfe** gelöst und würden StudyDesk selbst nutzen. Gelobt wurden das ruhige, übersichtliche Design, die geführte Datumseingabe, die Abgabenliste sowie die Modul-Kürzel mit Farben. Das **grösste Problem liegt im Dashboard**: «Nächste 5 Abgaben» zeigt zuerst überfällige Einträge, und «Diese Woche: 0» war nicht verständlich – TP2 fand dadurch nicht, was als Nächstes ansteht (Aufgabe 5 nur teilweise gelöst). Kleinere Punkte betreffen den Status-Button (Pfeil wirkt wie ein Dropdown, unklar ob gespeichert), die Standardzeit 23:59 bei Prüfungen, den Zähler «10 von 13» und die Ladezeit. Das Konzept ist bestätigt; anzupassen sind Details der Dashboard-Logik und Rückmeldungen, kein grundsätzlicher Umbau.

## 2 Testaufbau

| Angabe | Inhalt |
|---|---|
| Getestete Version | **TP1 und TP2 testeten nicht denselben Stand** (Korrektur 21.12.2026, Angabe Testleiter).<br>**TP2:** Netlify-Deploy-Preview **mit** Kanban (10a) und 10b (Suche, Sortierung, Status zurück); Preview von PR #76, https://deploy-preview-76--study-desk-mr.netlify.app, Branch `feat/suche-sortierung`, App-Code ab `a86e1ea`.<br>**TP1:** Live-App https://study-desk-mr.netlify.app, `main` @ `6c6d88d` (Merge PR #70, 16.12.2026, 14:18; Stand AP 0–9 und 09b, **ohne** Kanban 10a und ohne 10b). Seit 14:18 sind die Production-Deploys bei Netlify pausiert (Credits des Abrechnungszyklus aufgebraucht); die Merges von #73 (Kanban), #75 und #76 (10b) wurden nicht veröffentlicht («Skipped»). Festgestellt am 16.12. abends in der Netlify-Deploy-Liste; vorher war fälschlich `b289846` eingetragen. |
| Git-Tag | [`kk-test-2026-12-16`](https://github.com/mat058/study-desk/tree/kk-test-2026-12-16) (Stand von TP1; für die Preview von TP2 gibt es keinen Tag) |
| Separat deployt | Stand von TP1: Netlify-Permalink des Deploys von `6c6d88d`: https://6b228fac493a77f77ce3c57d--study-desk-mr.netlify.app (bleibt unverändert, auch wenn `main` weiterläuft; gleiche Datenbank wie die Live-App) |
| Art | formativ, moderiert, on-site, lautes Denken, ca. 10 Min. pro Person |
| Stichprobe | 2 Mitstudierende ZHAW SML (TP1, TP2), kennen StudyDesk nicht. TP2: 3. Semester, nutzt Notion und iPhone-Kalender. TP1: Profil nicht erfasst |
| Gerät | Matteos Laptop; TP1 zusätzlich kurz auf dem Smartphone |
| Aufgaben | 5 szenario-basierte Aufgaben A1–A5, schriftlich vorgelegt ([Testplan](materials/2026-12-16_testplan-kleinklasse.md), [Ausdruck TP1](materials/2026-12-16_testaufgaben-tp1.pdf), [Ausdruck TP2](materials/2026-12-16_testaufgaben-tp2.pdf)) |
| Protokolle | [TP1](protocols/2026-12-16_kk_TP1.md) · [TP2](protocols/2026-12-16_kk_TP2.md) (Feedback-Grid nach Vorlage SW14, anonym) |

**Fragestellungen** (aus dem Testplan): F1 Einstieg – vom leeren Start zum ersten Modul? · F2 Erfassen – Termine schnell und richtig einem Fach zuordnen? · F3 Fortschritt – Stand ändern und korrigieren verständlich? · F4 Übersicht (Proof of Value) – auf einen Blick sehen, was als Nächstes ansteht?

**Störungen im Testaufbau (Einschätzung Testleiter):** Bei TP2 stand im Login bereits `demo@studydesk.example` – vermutlich durch das Autofill des Browsers auf dem Testleiter-Laptop (kein privates Fenster oder gespeicherte Eingabe). TP2 sah danach Daten des Demo-Kontos (Modul PT schon vorhanden, Einträge «seit 318 Tagen» überfällig). Die Demo-Daten waren seit dem 01.12. gealtert. Das verstärkte die Befunde zu A2 und A5; der Kern des Dashboard-Problems bleibt aber bestehen (siehe P1).

**Kanban-Aussagen bei TP2 (korrigiert 21.12.2026):** TP2 testete auf einer Deploy-Preview, die das Kanban bereits enthielt. Die Aussagen zum Kanban («super praktisch zum Status schieben», «Kanban + Liste super») werden darum **gewertet**, als positive Rückmeldung einer Person. Vorher stand hier fälschlich, TP2 habe auf der Live-App ohne Kanban getestet. Auch die Netlify-Leiste (T3) passt zur Preview.

## 3 Kennzahlen

| Aufgabe | TP1 | TP2 | Zeit TP2 (geschätzt) |
|---|---|---|---|
| A1 Zugang | ohne Hilfe | ohne Hilfe | ~1 min |
| A2 Fach erfassen | ohne Hilfe | ohne Hilfe | ~1,5 min |
| A3 Zwei Termine | ohne Hilfe | ohne Hilfe | ~2 min |
| A4 Stand ändern + korrigieren | ohne Hilfe | ohne Hilfe | ~1 min |
| A5 Was steht an | ohne Hilfe | **teilweise** | ~1,5 min |

- **Erfolgsquote:** 9 von 10 Aufgaben ohne Hilfe gelöst, 1 teilweise (TP2, A5).
- **Zeit:** bei TP1 nicht gemessen; bei TP2 geschätzt, gesamt rund 7 Minuten. Die Annahme «Abgabe erfassen in unter 30 Sekunden» (README Kap. 2) lässt sich damit **nicht** prüfen – TP2 brauchte für zwei Termine inkl. Lesen der Aufgabe ca. 2 Minuten.
- **Nutzungsabsicht:** 2 von 2 würden StudyDesk nutzen (TP1: Dashboard besser als Moodle; TP2: auf Module/Abgaben/Prüfungen zugeschnitten, weniger überladen als Notion).

## 4 Antworten auf die Fragestellungen

| Frage | Ergebnis |
|---|---|
| F1 Einstieg | **Ja.** Beide registrierten sich ohne Hilfe; «voll clean, nicht überladen» (TP2), keine lästigen Passwortregeln (TP1). Einziger Stolperstein war das vorausgefüllte Demo-Login (Testaufbau). |
| F2 Erfassen | **Ja.** Formulare «mega selbsterklärend» (TP2); die geführte Datumseingabe wurde von TP1 besonders gelobt; Typ «Prüfung» positiv überraschend (TP2). Offen: Standardzeit 23:59 passt nicht zu Prüfungen (P5); Tempo noch nicht gemessen. |
| F3 Fortschritt | **Ja, mit Unsicherheit.** Beide änderten und korrigierten den Stand. TP2 klickte zum Korrigieren «halt nochmal drauf», obwohl die Preview den Knopf «‹ zurück» schon hatte (welcher Knopf benutzt wurde, ist nicht festgehalten), und war unsicher, ob gespeichert wurde; der Pfeil «›» wirkte wie ein Dropdown (P3). Der eigene Fund «Status nur vorwärts» (P4) ist in 10b behoben, wird durch TP2 aber **nicht** bestätigt (korrigiert 21.12.2026). |
| F4 Übersicht | **Teilweise.** TP1: alles Wichtige auf einen Blick. TP2: «Hä wieso ist das alles rot und seit 318 Tagen überfällig? Das ist doch nicht was als nächstes ansteht» – kommende Termine waren nicht auffindbar, «Diese Woche: 0» unklar (P1, P2). **Wichtigster Befund.** |

**Auf dem richtigen Weg?** Ja. Beide würden die App nutzen, die Workflows funktionieren, und die Kritik betrifft die Darstellung im Dashboard und Rückmeldungen – nicht das Konzept. Keine grundsätzliche Anpassung nötig.

## 5 Issue Map

Nach Steimle/Wallach (Vorlesung SW14): Arbeitsschritte von links nach rechts, Issues pro Testperson. Bewertung: **Ändern (hoch)** · **Ändern (tief)** · **Ändern, aber anders** · **Nichts ändern**.

| Arbeitsschritt | TP1 | TP2 | Eigener Test (Matteo) |
|---|---|---|---|
| A1 Zugang (Login/Registrieren) | 👍 keine Passwortregeln | 👍 «clean» · ⚠️ T1 Demo-E-Mail vorausgefüllt | – |
| A2 Fach erfassen | 👍 Design · 💡 P8 Balken dünner | 👍 selbsterklärend · ⚠️ T2 «PT ist ja schon da» (Demo-Daten) | – |
| A3 Termine erfassen | 👍 geführte Datumseingabe | 👍 Typ «Prüfung» · ❗ P5 23:59 bei Prüfung | – |
| A4 Stand ändern | 👍 mehrere Wege | ❗ P3 Pfeil wie Dropdown, gespeichert? | ❗ P4 Status nur vorwärts |
| A5 Übersicht (Dashboard) | 👍 alles auf einen Blick | ❗ P1 überfällige statt nächste · ❗ P2 «Diese Woche: 0» unklar · 👍 «kommt mit den Noten» ehrlich | – |
| Abgabenliste | – | ❗ P6 «10 von 13» – wo sind die anderen? | – |
| Allgemein | ❗ P7 Ladezeit · 💡 N1 Notenschnitt · 👍 Handy «fast besser als PC» | ⚠️ T3 Netlify-Leiste überdeckt Inhalt · 💡 N2 Demo-Hinweis | ❗ P7 Ladezeit |

Legende: ❗ Usability-Problem (P) · ⚠️ Störung durch den Testaufbau (T) · 💡 neue Idee/Anforderung (N, P8) · 👍 positiv.

## 6 Usability-Probleme im Detail

Schweregrad nach Nielsen (Folie SW14): 0 kein Problem · 1 kosmetisch · 2 klein (tiefe Priorität) · 3 gross (hohe Priorität) · 4 Katastrophe.

| ID | Ort (Screenshot) | Problem | Ursache | Empfehlung | Szenario | Schwere | TP | Bewertung |
|---|---|---|---|---|---|---|---|---|
| **P1** | Dashboard, «Nächste 5 Abgaben» ([Screenshot](../04-prototype/screenshots/2026-12-16_ap9_demo-dashboard.jpg)) | Überfällige Einträge stehen oben; kommende Termine sind nicht zu finden; widerspricht «als Nächstes» | `naechsteAbgaben` sortiert alle offenen Abgaben nach Frist, überfällige zuerst (`src/lib/dashboard.js`) | «Nächste Abgaben» nur mit kommenden Terminen; Überfällige getrennt anzeigen (eigener Block oder Link «8 überfällig ansehen» an der KPI-Karte) – entspricht TP2s Idee «Kommend getrennt von Überfällig» | A5 | **3** | TP2 | **Ändern (hoch)** |
| **P2** | Dashboard, KPI «Diese Woche» (gleicher Screenshot) | «0 Abgaben» unverständlich, obwohl im Dezember/Januar Termine offen sind | Definition (Mo–So der laufenden Woche, ohne überfällige, D40) ist nirgends sichtbar | Zeitraum zeigen («Mo 14.–So 20.12.») und darunter den nächsten Termin («nächste: in 5 Tagen») | A5 | **2** | TP2 | **Ändern (hoch)** – gehört zum Umbau von P1 |
| **P3** | Status-Button in der Abgabenliste ([Screenshot](../04-prototype/screenshots/2026-12-01_ap6_statuswechsel-toast.jpg)) | «In Arbeit ›» sieht aus wie ein Dropdown; nach dem Klick unsicher, ob gespeichert | Pfeil «›» ist ein typisches Dropdown-/Weiter-Symbol; Statuswechsel zeigt bewusst keinen Toast (D39) | Kurze sichtbare Bestätigung nach dem Klick (z. B. Zeile/Karte kurz hervorheben oder dezente Meldung) und eindeutigeres Symbol/Text («→ In Arbeit») | A4 | **2** | TP2 | **Ändern (tief)** |
| **P4** | Status-Button | Zurück nur im Kreis (Offen → In Arbeit → Erledigt → Offen) | nur `naechsterStatus` vorhanden | Button «‹ zurück» – **bereits umgesetzt in 10b** (PR #76; nicht im Stand von TP1, bei TP2 schon vorhanden) | A4 | **2** | Matteo | **Ändern** – erledigt, im nächsten Test prüfen |
| **P5** | Formular «Neue Abgabe», Feld Zeit ([Screenshot](../04-prototype/screenshots/2026-12-01_ap6_abgabe-neu-fehler.jpg)) | Standardzeit 23:59 passt nicht zu Prüfungen | Eine Standardzeit für alle Typen (`STANDARD_ZEIT` in `src/lib/konstanten.js`) | Bei Typ «Prüfung» Zeit leer lassen oder Hinweis «Uhrzeit der Prüfung eintragen» | A3 | **1** | TP2 | **Ändern (tief)** |
| **P6** | Abgabenliste, Kopfzeile «10 von 13 Einträgen» ([Screenshot](../04-prototype/screenshots/2026-12-01_ap6_abgaben-liste.jpg)) | Unklar, wo die übrigen 3 Einträge sind | Standardfilter «Offen + In Arbeit» blendet erledigte aus; der Zusammenhang wird nicht erklärt | Text ergänzen: «3 erledigte ausgeblendet – anzeigen» (Link setzt den Filter) | – (beim Erkunden) | **2** | TP2 | **Ändern (tief)** |
| **P7** | ganze App | Seiten laden spürbar langsam | *noch nicht gemessen* – Vermutungen: Region Netlify ↔ Atlas, Kaltstart, Abfragen nacheinander, Neuladen der ganzen Seite | Paket 10d Performance: erst messen, dann verbessern, dann erneut messen (Vorher/Nachher) | alle | **2** | TP1, Matteo | **Ändern (hoch)** |
| **P8** | Modulkarten/Fortschritt (welche Balken genau: *nicht erfasst*) | Balken wirken zu dick | – | Im ausführlichen Test beobachten; nur bei weiterer Nennung anpassen | A2 | **1** | TP1 | **Nichts ändern** (vorerst) |

**Störungen durch den Testaufbau** (keine Probleme der App, aber für den nächsten Test zu beheben):

| ID | Beobachtung | Ursache (Vermutung) | Massnahme |
|---|---|---|---|
| T1 | Demo-E-Mail im Login vorausgefüllt | Browser-Autofill auf dem Testleiter-Laptop | Test nur im privaten Fenster oder eigenem Browser-Profil |
| T2 | TP2 sah Demo-Daten (PT vorhanden, «seit 318 Tagen») | Test lief im Demo-Konto mit gealterten Daten | Jede Testperson eigenes, leeres Konto (`tpN@example.com`); Demo-Daten vor jedem Test mit `seed.js --demo --reset` erneuern |
| T3 | Netlify-Leiste unten rechts überdeckt Inhalt | TP2 testete auf einer Deploy-Preview; Netlify blendet die Leiste dort ein | Nächsten Test nicht auf einer Deploy-Preview durchführen; nichts an der App ändern |

**Neue Ideen/Anforderungen:** N1 Notenschnitt (TP1) → bereits geplante Erweiterung «Noten mit Wunschnote». N2 Hinweis/Umschalter für Demo-Daten (TP2) → tiefe Priorität; mit T2 grösstenteils gelöst.

## 7 Abgeleitete Verbesserungen

Priorisiert; Begründung in Kap. 6. Umgesetzte Verbesserungen werden in README Kap. 4 dokumentiert, wenn sie über den Mindestumfang hinausgehen.

| Prio | Verbesserung | Probleme | Begründung | Stand |
|---|---|---|---|---|
| 1 | Dashboard: «Nächste Abgaben» nur kommende, Überfällige getrennt; «Diese Woche» mit Zeitraum und nächstem Termin | P1, P2 | Schwere 3; betrifft die Kernfrage «Was steht an?» (Proof of Value, Persona Leonie) | **umgesetzt** in 10c (21.12.2026, D45, [#77](https://github.com/mat058/study-desk/issues/77)); noch nicht erneut mit Testpersonen geprüft |
| 2 | Performance messen und verbessern | P7 | von TP1 und Matteo genannt; beeinflusst jeden Workflow | offen (10d, [#78](https://github.com/mat058/study-desk/issues/78)) |
| 3 | Status zurück | P4 | eigener Fund beim Test von 10a | **umgesetzt** in 10b (PR #76) |
| 4 | Status-Button: sichtbare Bestätigung, eindeutiges Symbol | P3 | Unsicherheit bei jedem Statuswechsel | offen ([#79](https://github.com/mat058/study-desk/issues/79)) |
| 5 | Hinweis «x erledigte ausgeblendet – anzeigen» | P6 | kleine Änderung, klärt den Zähler | umgesetzt in 10m, seit 10p **anders gelöst** (D60, [#80](https://github.com/mat058/study-desk/issues/80)), siehe Nachtrag unten |
| 6 | Zeit bei Prüfungen nicht vorbelegen | P5 | kosmetisch bis klein | **umgesetzt** in 10e (22.12.2026, D46, [#81](https://github.com/mat058/study-desk/issues/81)); noch nicht erneut mit Testpersonen geprüft |
| – | Balkenstärke | P8 | erst bei weiterer Nennung | beobachten |

**Nachtrag zu P6 (29.12.2026, D60, [#80](https://github.com/mat058/study-desk/issues/80)):** anders gelöst. Statt des Hinweis-Links zählt die Kopfzeile nur noch Termine, die zum gewählten Status passen («9 Einträge», mit Modulfilter «3 von 9 Einträgen»). Grund: zu viel Text (Entscheid Matteo).

## 8 Grenzen dieses Kurztests

- Nur **2 Testpersonen**, beide aus demselben Studiengang; kein Ersatz für den ausführlichen Test (Folie SW14: 5–10 Personen).
- **Zeiten** bei TP1 nicht gemessen, bei TP2 nur geschätzt; Profil von TP1 nicht erfasst.
- **Testaufbau-Störungen** T1–T3 haben Ergebnisse bei TP2 beeinflusst.
- **Zwei verschiedene Stände:** TP1 testete die Live-App, TP2 eine Deploy-Preview mit Kanban. Die Ergebnisse sind darum nur bedingt vergleichbar, und für den Stand von TP2 gibt es keinen eigenen Git-Tag (Preview von PR #76, https://deploy-preview-76--study-desk-mr.netlify.app, Branch `feat/suche-sortierung`, App-Code ab `a86e1ea`). Lehre: alle Personen über dieselbe feste URL testen lassen und diese im Protokoll notieren.
- TP1 testete die Live-App (gleiche Datenbank wie im Betrieb); die eingetragene Version war zuerst falsch (`b289846` statt `6c6d88d`, siehe Kap. 2) – Lehre: Version vor dem Test in Netlify («Published») prüfen, nicht aus Git ableiten. Permalink: https://6b228fac493a77f77ce3c57d--study-desk-mr.netlify.app
- Kanban (10a) und die Funktionen aus 10b (Suche, Typ-Filter, Sortierung, Status zurück) waren nicht Teil des Stands von TP1; TP2 hatte beides (Preview von PR #76).

## 9 Lehren für den ausführlichen Test

Abgleich mit Vorlesung SW14 («Typischer Ablauf», Testreport, Schweregrad) und Bewertungsraster (Evaluation 10 Punkte: Planung, Durchführung, Auswertung, Evidenz, Verbesserungsvorschläge).

**Schon gut (beibehalten):**
- Fragestellungen vorab festgelegt, szenario-basierte Aufgaben ohne Lösungsbegriffe, schriftlich vorgelegt
- Skript mit Einführung, Kurzfragen nach jeder Aufgabe und Abschlussinterview
- Protokoll mit Feedback-Grid, anonymisiert; Version mit Git-Tag festgehalten
- Auswertung mit Issue Map, Schweregrad, Ursache und Empfehlung (diese Datei)

**Fehlt noch / besser machen:**
- [ ] **Recruiting:** 5 Personen (auch ausserhalb des eigenen Studiengangs, z. B. Erstsemestrige wie Persona Leonie und Studierende mit Nebenjob wie Julian), Termine fixieren; remote per Teams mit geteiltem Bildschirm möglich
- [ ] **Kurzinterview vor dem Test** (Profil: Semester, Nebenjob, bisherige Tools) – bei TP1 fehlte das
- [ ] **Usability Goals mit Zielwerten** statt nur Fragen, z. B. «4 von 5 Personen erfassen eine Abgabe in höchstens 60 Sekunden» und «4 von 5 nennen die nächste Abgabe in höchstens 15 Sekunden»
- [ ] **Zeit pro Aufgabe mit Stoppuhr** messen
- [ ] **SUS-Fragebogen** am Schluss (quantitativ, Methoden-Erweiterung)
- [ ] **Saubere Testumgebung:** privates Fenster, leeres Konto pro Person, Demo-Daten erneuert (T1–T3)
- [ ] **Getestete Version:** Git-Tag **und** Netlify-Permalink, eigene Test-Datenbank über `DB_NAME` (Projektregel)
- [ ] **Aufgaben ergänzen:** Eintrag bearbeiten und löschen (Wunsch TP2), Suche/Sortierung, Kanban, Status zurück; A5 so formulieren, dass das Dashboard geprüft wird
- [ ] **Nach Möglichkeit aufzeichnen** (Bildschirm und Ton, nur mit Einverständnis) – Evidenz für die Beobachtungen
- [ ] **Testreport** nach Folie SW14 und **Vorher/Nachher-Messung** nach den Verbesserungen (gleiche Aufgaben, 1–2 Personen)

## Issues

Angelegt am 16.12.2026 mit Label `usability` und Milestone «5 Validate»; auf dem Board stehen P1/P2 und P7 unter «Als Nächstes», die übrigen im Backlog.

| Issue | Titel | Probleme |
|---|---|---|
| [#77](https://github.com/mat058/study-desk/issues/77) | Dashboard: kommende und überfällige Abgaben trennen, «Diese Woche» erklären | P1, P2 |
| [#78](https://github.com/mat058/study-desk/issues/78) | Performance messen und verbessern (Vorher/Nachher) | P7 |
| [#79](https://github.com/mat058/study-desk/issues/79) | Status-Button: Bestätigung nach Klick, eindeutiges Symbol | P3 |
| [#80](https://github.com/mat058/study-desk/issues/80) | Abgabenliste: Hinweis auf ausgeblendete erledigte Einträge | P6 |
| [#81](https://github.com/mat058/study-desk/issues/81) | Prüfung: Uhrzeit nicht mit 23:59 vorbelegen | P5 |
