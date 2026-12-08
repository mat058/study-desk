# Coaching W13 – Skript

**Mittwoch, 9.12.2026, 11:30–11:40 · MS Teams · Benjamin Kühnis** (gebucht auf Moodle, «Coaching Woche 13 – Terminwahl»)

> **Ziel:** Feedback zur Dokumentation, Bestätigung der KI-Absprache zum Figma-Mockup, Plan für die Erweiterungen absegnen und wissen, wo ich für die 6 stehe.

---

## Vorbereitung (bis 11:25)

- [ ] **Tabs offen** (Reihenfolge = Ablauf):
  1. Live-App mit Demo-Konto, Dashboard: https://study-desk-mr.netlify.app
  2. README auf GitHub: https://github.com/mat058/study-desk
  3. [`docs/ki-einsatz.md`](../docs/ki-einsatz.md) (Modellwahl, Prüfung pro Arbeitspaket)
  4. Mail-Beleg Max: [`docs/03-decide/2026-11-25_mail-max-ki-mockup-absprache.png`](../docs/03-decide/2026-11-25_mail-max-ki-mockup-absprache.png)
  5. Prüftabelle Mockup: [`docs/03-decide/mockup-review/README.md`](../docs/03-decide/mockup-review/README.md)
  6. Erweiterungs-Fahrplan: [`docs/04-prototype/implementierungsplan.md`](../docs/04-prototype/implementierungsplan.md), Abschnitt 11
- [ ] **Teams:** Bildschirm teilen kurz testen, Benachrichtigungen aus, Terminal und Umgebungsdatei schliessen (keine Secrets am Bildschirm)
- [ ] **Mirella:** Hat sie auf die Mail vom 29.11. geantwortet? Falls ja, Antwort bereithalten
- [ ] Dieses Skript offen lassen, Antworten unten direkt eintragen

**Zahlen auf einen Blick:** Mindestumfang (AP 0–9) live seit 1.12. · 226 Unit-Tests · CI bei jedem PR · 42 Entscheide (D1–D42) · 7 Epics, 35 User Stories · 19 Mockup-Screens · 39 KI-Log-Einträge · Abgabe 10.01.2027

---

## Ablauf (10 Minuten)

| Zeit | Teil | Frage |
|---|---|---|
| 0:00–0:30 | 1 Einstieg | – |
| 0:30–2:00 | 2 Was ich gemacht habe (+ 20 s App) | – |
| 2:00–5:00 | **3 Dokumentation** (Schwerpunkt) | Frage 1 |
| 5:00–6:30 | 4 Figma-Mockup mit KI | Frage 2 |
| 6:30–8:00 | 5 Erweiterungen und Usability-Test | Frage 3 |
| 8:00–10:00 | 6 Wo stehe ich? | Frage 4 |

**Wenn die Zeit knapp wird:** Teil 2 kürzen. Fragen 1, 2 und 4 müssen gestellt sein.

---

## 1 Einstieg (30 s)

> «Danke für die Zeit. Ich zeige kurz, wo ich mit StudyDesk stehe, und habe vier Fragen: zur Dokumentation, zur Absprache wegen KI im Figma-Mockup, zu den Erweiterungen und am Schluss die wichtigste: Wo stehe ich aus Ihrer Sicht, und was fehlt mir noch für eine 6?»

## 2 Was ich gemacht habe (1,5 Min.)

> «StudyDesk ist ein Semester-Hub: Module, Abgaben und Deadlines an einem Ort statt verteilt auf Moodle, PDFs und Mails.»

- **Understand bis Decide:** Personas, Requirements mit 7 Epics und 35 User Stories (MoSCoW), Crazy 8s, 11 eigene iPad-Skizzen, Wireframes, klickbares Figma-Mockup.
- **Prototyp:** Mindestumfang komplett und live seit 1.12.: Registrieren und Login, Module, Abgaben mit Status-Workflow (Offen → In Arbeit → Erledigt), Dashboard, Modul-Space. SvelteKit, MongoDB Atlas, Netlify.
- **Vorgehen:** Jeder Schritt hat ein Issue, einen Branch, einen Pull Request mit Review und läuft durch die CI (226 Tests).

🖥️ **Bildschirm (20 s):** Dashboard → in «Abgaben» einen Status weiterklicken → Toast zeigen.

## 3 Dokumentation (3 Min.) – Schwerpunkt

> «Am wichtigsten ist mir die Dokumentation. Kurz, wie ich dokumentiere und was.»

**Wie:**
- **Laufend, nicht am Schluss.** Kein Schritt gilt als fertig ohne Nachweis (Text, Codestelle, Screenshot). Claude führt die Doku nach jedem Schritt nach, ich prüfe und korrigiere.
- **README nach Ihrer Vorlage**, alle Kapitel; die Details liegen in `docs/`, nach Phasen geordnet (01-understand bis 05-validate) und verlinkt.
- **Gegen das Bewertungsraster geprüft** mit einem eigenen Prüfbefehl (`/doku-check`).

**Was:**

| Was | Wo |
|---|---|
| 42 Entscheide mit Optionen und Begründung | `docs/decisions.md` |
| KI-Log: jede Session mit Modell, Aufgabe und eigener Prüfung | `docs/ai-log.md` |
| KI-Reflexion: welches Modell wofür und warum, was gut und was schlecht lief, pro Arbeitspaket was die KI gemacht hat, wie ich geprüft und was ich geändert oder abgelehnt habe | `docs/ki-einsatz.md` |
| Prompt-Rezepte pro Arbeitspaket (00–09) | `docs/prompts/` |
| Review-Berichte vor jedem Pull Request (AP 3–9) | `docs/extensions/` |
| Über 130 Bilder (Skizzen, Mockup, Screenshots inkl. Fehler-, Leer- und Handy-Zustände) mit festem Namensschema | `docs/…`, Regeln in `docs/SCREENSHOTS.md` |
| Originale meiner eigenen Texte (`*_original.md`), damit meine Leistung belegbar bleibt | `docs/01-understand/` |
| Quellen und Lizenzen | `docs/sources.md` |
| Autonomer Lauf vom 1.12.: Claude Code hat AP 6–9 gebaut, während ich weg war; danach habe ich alles geprüft. Offen dokumentiert, auch die Pannen | `docs/organisation/2026-12-01_autonomer-lauf.md` |

🖥️ **Bildschirm:** README kurz scrollen (Kap. 3.4, Kap. 6) → `docs/ki-einsatz.md` Tabelle §5.

**❓ Frage 1:**
> «Ist das so, wie Sie es sich vorstellen, oder ist es zu viel? Konkret: Ist das README zu detailliert, sollte ich mehr nach `docs/` auslagern? Und reicht die KI-Deklaration in dieser Form: Modell, Begründung, eigene Prüfung?»

*Nachfrage, falls Zeit:* «Lesen Sie bei der Bewertung vor allem das README, oder schauen Sie auch in `docs/`?»

## 4 Figma-Mockup mit KI (1,5 Min.)

> «In Übung 10 steht ‹keine KI-Funktionen›. Ich habe das Mockup mit Claude über die Figma-Schnittstelle bauen lassen, nach meinen Skizzen und Vorgaben. Bevor ich weitergemacht habe, habe ich am 25.11. Max Meisterhans gefragt. Seine Antwort: in Ordnung, wenn ich das Mockup wirklich prüfe, selbst anpasse und das dokumentiere, mit dem Vermerk, dass es abgesprochen ist. Mirella Moser bewertet diesen Teil, ich habe sie am 29.11. informiert.
> Gemacht habe ich das so: jeden Screen mit meinen Skizzen verglichen, selbst in Figma angepasst, einen neuen Screen M19 ‹Leerer Start› ergänzt und alles in einer Prüftabelle mit Vorher/Nachher festgehalten. Der Vermerk steht im README in Kap. 3.3.»

🖥️ **Bildschirm:** Mail-Beleg → Prüftabelle Vorher/Nachher.

**❓ Frage 2:**
> «Können Sie bestätigen, dass das so in Ordnung ist und ich dafür keinen Abzug bekomme? Und reicht die Dokumentation dazu, oder soll ich noch etwas ergänzen?»

*Falls er sagt «das entscheidet Mirella»:* «Soll ich mir das von ihr noch schriftlich bestätigen lassen?»

## 5 Erweiterungen und Usability-Test (1,5 Min.)

> «Ein Teil der Erweiterungen ist schon umgesetzt und nach dem Schema in Kap. 4 dokumentiert, der Rest ist geplant.»

**Schon dokumentiert (Kap. 4.2):**
- Requirements Engineering: Epics, User Stories mit Akzeptanzkriterien, MoSCoW
- KI-Agenten-Workflow: Projektregeln, eigene Befehle, Hooks (Secrets technisch gesperrt, Formatierung und Tests automatisch nach Änderungen), Review-Agent vor jedem Pull Request, Prompt-Rezepte
- Projektorganisation: Issues mit Akzeptanzkriterien, Board, Pull Requests mit Deploy-Preview
- CI mit GitHub Actions (Formatierung, Tests, Build)

**Geplant:**
- **Produkt:** Kanban mit Suche und Sortierung, Noten mit Wunschnote, PDF-Import des Semesterprogramms (ohne KI, nur Code), bei Zeit Kalender mit .ics-Abo
- **Qualität:** End-to-End-Test (Playwright), Barrierefreiheit prüfen
- **Methoden:** heuristische Evaluation vor dem Test, SUS-Fragebogen und Zeitmessung im Test, Vorher/Nachher-Messung nach den Verbesserungen
- **Usability-Test W14:** getestete Version separat deployt, mit Git-Tag und eigener Test-Datenbank

**❓ Frage 3:**
> «Reicht dieser Plan für die vollen 40 Punkte? Zählen die vier bereits dokumentierten Erweiterungen so? Und lieber wenige Produkt-Erweiterungen sauber oder mehrere?»

*Nachfrage, falls Zeit:* «Was erwarten Sie beim Usability-Test genau: wie viele Personen, und dürfen es Mitstudierende sein?»

## 6 Wo stehe ich? (2 Min.)

**❓ Frage 4 (die wichtigste):**
> «Wenn Sie heute bewerten müssten: Wo stehe ich, und was fehlt mir noch für eine 6?»

*Nachfrage:* «Was ist der grösste Schwachpunkt, den ich zuerst angehen sollte?»

> «Vielen Dank, das hilft mir sehr.»

---

## Notizen während des Coachings

| Frage | Antwort Benjamin Kühnis | To-do |
|---|---|---|
| 1 Dokumentation | | |
| 2 Figma-Mockup mit KI | | |
| 3 Erweiterungen / Test | | |
| 4 Stand / Note 6 | | |
| Sonstiges | | |

## Nach dem Coaching

- [ ] Notizen oben direkt nach dem Call ergänzen (solange alles frisch ist)
- [ ] Mit Claude: Antworten in die Doku übernehmen (Coaching-Protokoll, KI-Log, je nach Antwort README Kap. 3.3, 4 oder 6) und To-dos als Issues anlegen
