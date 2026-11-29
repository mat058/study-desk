# KI-Einsatz – laufende Notizen (Grundlage für README Kap. 6)

Hier halte ich **konkrete Situationen** fest: was die KI gemacht hat, wie ich es geprüft habe, was gut ging, was nicht, und wie ich reagiert habe. Das chronologische Protokoll aller Sessions steht in [ai-log.md](ai-log.md); diese Datei ist die Reflexion dazu.

Leitfragen (aus Übung 11): Wie ist die Zusammenarbeit organisiert und warum? Wo setze ich KI ein, wo bewusst nicht? Was überlasse ich dem Agent, was mache ich selbst? Wie prüfe ich die Ergebnisse? Was hat sich bewährt, was würde ich anders machen?

## 1 Organisation der Zusammenarbeit

| Was | Wie | Warum | Beleg |
|---|---|---|---|
| Zwei Werkzeuge | Claude-Chat für Planung, Entscheide, Figma, Doku; Claude Code im Repo für die Implementierung | Planung braucht Überblick über Kursunterlagen und Bewertung, Code braucht das Repo und das Terminal | [CLAUDE.md](../CLAUDE.md), [AGENTS.md](../AGENTS.md) |
| Modellwahl | Planen mit Opus, umsetzen mit Sonnet (`opusplan`) | Fehler im Plan sind teuer, die Umsetzung eines freigegebenen Plans ist klar umrissen | D21, `.claude/settings.json` |
| Feste Regeln für den Agent | `CLAUDE.md` mit Code-Konventionen, Doku-Regeln, Grenzen (keine Secrets, kein Push ohne Freigabe) | Der Agent startet jede Session ohne Gedächtnis; die Regeln sorgen für gleichbleibende Qualität | [CLAUDE.md](../CLAUDE.md) |
| Ein Issue pro Schritt | Ich schreibe die Issues, der Agent arbeitet pro Issue auf einem Branch, ich prüfe den PR | Kleine, prüfbare Schritte statt eines grossen Wurfs | Board, Issues, PRs |
| Wiederverwendbare Aufträge | Prompt-Rezepte und Commands | Gleiche Aufgaben laufen gleich ab und sind nachvollziehbar | [prompts/](prompts/), `.claude/commands/` |

## 2 Wo KI, wo bewusst nicht

| Phase | KI | Selbst |
|---|---|---|
| Understand/Define | Fragenkataloge, Formulierung, User Stories aus den Epics | Rohantworten, Personas, alle Entscheide |
| Sketch | Skizzen als Wireframes in Figma nachgebaut | Crazy 8s, alle iPad-Skizzen |
| Decide | Mockup in Figma nach meinen Vorgaben, Flowcharts | Variantenwahl, Designvorgaben, Ideen (Wunschnote), Prüfung und Anpassungen am 29.11. |
| Prototype | Code pro Issue (Claude Code) | Issues, Plan freigeben, testen, PR prüfen, committen, deployen |
| Validate | _folgt_ | Tests mit Personen führe ich selbst durch |

## 3 Konkrete Situationen

### 3.1 Gut funktioniert: Verlinkung des Mockups geprüft (24.11.)
- **Situation:** Das Mockup hat rund 150 Klickziele. Von Hand ist das fehleranfällig.
- **KI:** hat alle Klickziele ausgewertet und drei fehlerhafte Verknüpfungen gefunden und korrigiert.
- **Meine Prüfung:** Prototyp im Browser durchgespielt (15 Workflows, Tabelle in der Abgabe Übung 10).
- **Erkenntnis:** Für vollständige, mechanische Prüfungen ist die KI stark; das Durchspielen aus Nutzersicht bleibt meine Aufgabe.

### 3.2 Nicht gut funktioniert: Vorgabe der Übung übersehen (24./25.11.)
- **Situation:** Übung 10 verlangt «keine KI-Funktionen». Ich habe entschieden, das Mockup trotzdem mit KI umzusetzen (D20), weil im Projekt KI erlaubt ist.
- **Problem:** Die Vorgabe der Übung gilt verbindlich. Die KI hat auf den Widerspruch hingewiesen, die Klärung lag aber bei mir.
- **Reaktion:** Bei Max Meisterhans nachgefragt (25.11.). Vereinbart: in Ordnung, wenn ich echt prüfe, selbst anpasse und dokumentiere. Mirella Moser am 29.11. informiert.
- **Erkenntnis:** Bei Widersprüchen zwischen Übung und Projektregeln zuerst fragen, dann umsetzen.
- **Beleg:** [E-Mail](03-decide/2026-11-25_mail-max-ki-mockup-absprache.png), D20, D22

### 3.3 KI-Ergebnis war nicht fertig: Befunde der Mockup-Prüfung (29.11.)
- **Situation:** Beim Prüfen Screen für Screen zeigte sich, was im KI-Mockup nicht stimmte: Design-Notizen als Nutzertext («Fehlerzustand: …»), Platzhalter statt Icons, falsche Anzahl Einträge, fehlende Rückmeldung nach dem Speichern, kein Leer-Zustand.
- **Reaktion:** Selbst in Figma angepasst, neuen Screen M19 gebaut, Rest als Aufgaben für den Code festgehalten.
- **Erkenntnis:** Ein KI-Mockup sieht schnell fertig aus. Fehler findet man erst, wenn man jeden Screen aus Sicht einer Nutzerin liest. Der Leer-Zustand fehlte, weil die KI immer mit Beispieldaten arbeitet.
- **Beleg:** [Prüfprotokoll](03-decide/mockup-review/README.md), D22, D23

### 3.4 Technische Grenze: Dateien in Figma (24. und 29.11.)
- **Situation:** Die KI kann keine Bilder in Figma hochladen; die bereitgestellten SVG-Icons liessen sich bei mir nicht einsetzen.
- **Reaktion:** Foto selbst eingesetzt; Icons als PNG neu erzeugt und selbst eingesetzt.
- **Erkenntnis:** Mit einem zweiten Format kommt man schneller weiter als mit Fehlersuche.

### 3.5 Eigene Nacharbeit mit Folgefehler (29.11.)
- **Situation:** Nach dem Einsetzen der Icons war im Export auf mehreren Screens «Dashboard» als aktiver Punkt markiert; zwei Screens hatten noch Platzhalter.
- **Wie gefunden:** Die KI hat den neuen Gesamtexport mit dem alten verglichen.
- **Reaktion:** Bewusst nicht mehr in Figma korrigiert, sondern als Anforderung für die Sidebar-Komponente festgehalten (aktiver Punkt aus der Route).
- **Erkenntnis:** Nach jeder Änderung den ganzen Stand prüfen, nicht nur die geänderte Stelle.

## 4 Wie ich Ergebnisse prüfe

- Texte lesen und korrigieren; Originale meiner eigenen Texte bleiben als `*_original.md` erhalten.
- Mockup: durchklicken und Screen für Screen mit Skizzen und Entscheiden vergleichen.
- Code (ab Übung 11): Plan vor der Umsetzung freigeben, App selbst im Browser testen, PR lesen, Tests (Vitest), `/security-check` vor dem Merge von Login, `/doku-check`.
- Abgleich mit Kursunterlagen und Bewertungsraster.

## 5 Implementierung (wird laufend ergänzt)

| Datum | Arbeitspaket / Issue | Modell | Was der Agent gemacht hat | Wie geprüft | Was ich geändert oder abgelehnt habe | Beleg (PR, Commit) |
|---|---|---|---|---|---|---|
| | | | | | | |

## 6 Was sich bewährt hat / was ich anders machen würde

_Wird am Projektende ausformuliert._ Stichworte bisher: erst eigener Entwurf, dann KI; feste Regeln in `CLAUDE.md`; Vorgaben der Übungen vor dem KI-Einsatz prüfen.
