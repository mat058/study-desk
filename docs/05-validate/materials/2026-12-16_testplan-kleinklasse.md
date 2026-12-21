# Usability-Test Kleinklasse SW14 – Testplan (16.12.2026)

Kurztest in der Kleinklasse (Übung «Usability Evaluation», SW14): moderiert, on-site, lautes Denken, ca. 10 Min. pro Person, **zwei Testpersonen** (TP1, TP2; Mitstudierende, kennen StudyDesk nicht) – erfüllt die Vorgabe der Übung (mind. 2). Gilt als erste, formative Testrunde; der ausführliche Test mit weiteren Personen folgt später.

## Getestete Version
Vorgabe SW14 (Übung «Usability Evaluation», Folie «Abgabe»): «URL der getesteten Version (separat deployt) oder Commit/Tag»; wird der Prototyp danach überarbeitet, muss der Zustand der evaluierten Version festgehalten sein. Projektregel (CLAUDE.md): separat deployt **und** Git-Tag.

- **Korrektur 21.12.2026 (Angabe Testleiter):** TP2 testete auf einer Netlify-Deploy-Preview **mit** Kanban (10a) und 10b (Suche, Sortierung, Status zurück) (Preview von PR #76, https://deploy-preview-76--study-desk-mr.netlify.app, Branch `feat/suche-sortierung`, App-Code ab `a86e1ea`). Die folgenden Angaben gelten nur für **TP1**.
- Getestet über: https://study-desk-mr.netlify.app (Production-Deploy von `main`)
- Commit: `main` @ `6c6d88d` (Merge PR #70, 16.12.2026, 14:18; Stand AP 0–9 und 09b, **ohne** Kanban 10a und ohne 10b) – **Korrektur 16.12. abends:** ursprünglich stand hier `b289846` (Merge PR #75, mit Kanban). Seit 14:18 sind die Production-Deploys bei Netlify pausiert (Credits des Abrechnungszyklus aufgebraucht); die Merges von #73 (Kanban), #75 und #76 (10b) wurden nicht veröffentlicht («Skipped»). Festgestellt am 16.12. abends in der Netlify-Deploy-Liste; vorher war fälschlich `b289846` eingetragen.
- Git-Tag: `kk-test-2026-12-16` auf `6c6d88d` (von Matteo gesetzt, 16.12.; zuerst auf `b289846`, korrigiert) → https://github.com/mat058/study-desk/tree/kk-test-2026-12-16
- Separat deployt: Netlify-Permalink des Deploys von `6c6d88d`: https://6b228fac493a77f77ce3c57d--study-desk-mr.netlify.app (eingetragen 16.12. abends)
- Einschränkung: Der Permalink nutzt dieselbe Datenbank wie die Live-App (keine eigene Test-DB); für den Kurztest unkritisch, da TP1/TP2 eigene Konten verwenden
- Nachtragen in README: Projektübersicht «Getestete Version» und Kap. 3.5

## Ziele der Prüfung (Fragestellungen)
1. **Einstieg:** Finden neue Nutzer:innen ohne Hilfe vom leeren Start zum ersten Modul?
2. **Erfassen:** Können Termine (Leistungsnachweise) schnell und fehlerfrei erfasst und einem Fach zugeordnet werden?
3. **Fortschritt:** Wird verstanden, wie man den Bearbeitungsstand eines Termins ändert (und wieder korrigiert)?
4. **Übersicht / Proof of Value:** Hilft die App, auf einen Blick zu sehen, was als Nächstes fällig ist?

Kennzahlen pro Aufgabe: Erfolg (ohne Hilfe / mit Hilfe / nicht gelöst), Zeit (Stoppuhr), Beobachtungen.

## Testaufbau
- Testperson: Matteos Laptop, Live-App im **privaten Fenster**, abgemeldet, Startseite = Login
- Aufgaben: auf Matteos Smartphone (dieses Dokument, nur Abschnitt «Für die Testperson»)
- Testperson legt ein **eigenes Testkonto** an (Fantasie-Mail `tp1@example.ch` bzw. `tp2@example.ch`) → kein Demo-Passwort nötig, Demo-Daten bleiben unverändert
- Nach dem Test: Testkonten löschen (`node --env-file=.env scripts/loesche-test-user.js tp1@example.ch` (und `tp2@example.ch`), nur Matteo)
- Protokolle: `../protocols/2026-12-16_kk_TP1.md` und `…_TP2.md` (Feedback-Grid, anonymisiert)

---

## Für die Testperson

**Ausgangslage**
Sie studieren Wirtschaftsinformatik an der ZHAW. Das Semester läuft, und Sie verlieren langsam den Überblick über Ihre Fächer und Termine. Ein Kollege hat Ihnen StudyDesk empfohlen. Sie möchten ausprobieren, ob die App Ihnen hilft.

**Aufgabe 1**
Sie möchten StudyDesk ausprobieren und dafür einen eigenen Zugang haben. (Verwenden Sie eine erfundene E-Mail-Adresse, z. B. tp1@example.ch.)

**Aufgabe 2**
Dieses Semester besuchen Sie das Fach «Prototyping» (Kürzel PT). Sie möchten, dass dieses Fach in Ihrer Übersicht erscheint.

**Aufgabe 3**
In Prototyping müssen Sie am 10. Januar 2027 Ihr Projekt einreichen, und am 21. Januar 2027 schreiben Sie die Prüfung. Sie möchten beide Termine festhalten, damit Sie sie nicht vergessen.

**Aufgabe 4**
Mit dem Projekt haben Sie bereits angefangen. Das soll man in StudyDesk sehen. Kurz danach merken Sie, dass Sie sich vertan haben: Eigentlich haben Sie doch noch nicht angefangen. Korrigieren Sie das.

**Aufgabe 5**
Sie möchten auf einen Blick sehen, was bei Ihnen als Nächstes ansteht.

---

## Für den Testleiter

**Einführung (30 s):** «Getestet wird die App, nicht du. Denk bitte laut. Ich helfe nur, wenn du nicht weiterkommst. Diskussion am Schluss.»

**Kurzfragen nach jeder Aufgabe**
- A1: War klar, wo es losgeht? Was hast du nach der Anmeldung erwartet?
- A2: War klar, was die Felder bedeuten? Hat etwas gefehlt?
- A3: Wie hast du das Fach zugeordnet? Ging das schnell genug?
- A4: Wie hast du den Stand geändert? War die Korrektur einfach? *(Bekannter Punkt: Status lässt sich nur vorwärts schalten – beobachten, ob es auffällt.)*
- A5: Wo hast du hingeschaut? Fehlte dir etwas auf dem Überblick?
- Allgemein: Was mochtest du, was weniger? Gab es Probleme? Hast du etwas vermisst?

**Abschlussinterview**
1. Was ist dir besonders positiv aufgefallen?
2. Was ist dir besonders negativ aufgefallen?
3. Nutzt du etwas Ähnliches (Notion, Kalender, Moodle, Excel …)? Was ist dort besser/schlechter?
4. Würdest du StudyDesk im Semester nutzen? Warum (nicht)?
5. Waren die Aufgaben realistisch? Welche Funktion hat gefehlt?

## Protokoll (Vorlage, ausgefüllt in `protocols/2026-12-16_kk_TP1.md` / `…_TP2.md`)

| Aufgabe | Erfolg (ohne Hilfe / mit Hilfe / nein) | Zeit | Beobachtung |
|---|---|---|---|
| A1 | | | |
| A2 | | | |
| A3 | | | |
| A4 | | | |
| A5 | | | |

**Feedback-Grid** – Testperson: TP1 · Version: `6c6d88d` · Datum: 16.12.2026

| 👍 Was hat gut funktioniert / gefallen? | 👎 Was hat nicht funktioniert / gestört / gefehlt? |
|---|---|
| | |

| 💡 Neue Ideen / Anforderungen | ❓ Was war unklar (Abfolge, Begriffe, Texte)? |
|---|---|
| | |
