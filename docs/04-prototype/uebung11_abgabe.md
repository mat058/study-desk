# Übung 11 – Abgabe Zwischenstand (Prototyping mit KI)

**Kurs:** Prototyping HS26, Woche 11 · **Frist:** Di 01.12.2026, 23:59 · **Abgegeben:** 01.12.2026, 22:21 (Bestätigung von Moodle per Mail)

## Anforderungen (Kurzfassung)
Quelle: `ZHAW/HS26-27/Prototyping/SW11/Übung 11/Uebung 11 - Prototyping mit KI.pdf` (Kursordner, nicht im Repo).

- Auf Moodle abgeben: **Link zur deployten App** und **URL des GitHub-Repositorys**.
- Bei einem privaten Repository die Dozierenden als Collaborators hinzufügen. Unser Repository ist öffentlich, das war nicht nötig.
- Es ist ein **Zwischenergebnis**: Die App musste noch nicht fertig sein. Die KI-Dokumentation (README Kap. 6) gehört erst zur finalen Abgabe.

## Was abgegeben wurde
| Was | Link |
|---|---|
| Deployte App | https://study-desk-mr.netlify.app |
| GitHub-Repository | https://github.com/mat058/study-desk |

## Stand der App bei der Abgabe
- **AP 0–9 gemergt:** Login, Module, Abgaben, Dashboard, Modul-Space, CI und Demo-Konto. Die letzten PRs #61–#65 wurden am 01.12. um 21:42–21:54 gemergt (Merge-Lauf nach dem autonomen Lauf, [Übersicht](../organisation/2026-12-01_autonomer-lauf.md)).
- **226 Unit-Tests**, CI (GitHub Actions, Node 22 und 24) grün, Production nach dem letzten Merge geprüft.
- Demo-Konto `demo@studydesk.example` kurz vor der Abgabe angelegt (ca. 22:15).
- Damit ist der Mindestumfang erfüllt: siehe [implementierungsplan.md §2](implementierungsplan.md#2-mindestumfang-übung-11-und-wie-studydesk-ihn-erfüllt).

## Weiterführend
- KI-Einsatz bei der Implementierung und Nachbereitung des autonomen Laufs: [docs/ki-einsatz.md](../ki-einsatz.md) §5 und §5a.
- Getestete Version mit Git-Tag folgt mit AP 11.
