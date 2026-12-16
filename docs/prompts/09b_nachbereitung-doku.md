# 09b – Nachbereitung: Doku-Rückstand, Demo-Konto, Foto, Aufräumen

**Datum:** 2026-12-16 · **Phase:** Prototype (Abschluss Mindestumfang, vor AP 10) · **Issue:** #38, #57

> Zwischenschritt zwischen AP 9 und AP 10: kein neuer Code, sondern Doku, Aufräumen und das Platzhalter-Foto. Rezept vom Chat (Claude Opus 5.5) geschrieben, Fakten aus Moodle-Mail, Kursordner und Repo am 16.12. geprüft.

## Ziel
Alles schliessen, was seit dem Merge-Lauf vom 01.12. offen ist, damit AP 10 (Erweiterungen) auf einem sauberen Stand beginnt.

## Kontext (relevante Dateien)
- `docs/organisation/2026-12-01_autonomer-lauf.md` (§3 Verständnisfragen AP 6–9, §5–6 Merge-Lauf)
- `docs/prompts/03_login.md`, `04_toast.md`, `05_module.md` (je «Verständnisfragen» im Abschnitt «Ergebnis»)
- `docs/ki-einsatz.md` (§5 Tabelle, §6), `docs/ai-log.md` (neuester Eintrag oben), `docs/decisions.md` (D35, D38, D42)
- `README.md` Zeile «Testzugänge» in der Projektübersicht, Kap. 3.4.2, Kap. 6.1–6.3
- `docs/sources.md` (Foto-Eintrag), `src/lib/assets/login-hintergrund.jpg`, `src/routes/(auth)/+layout.svelte`
- Kursunterlagen: `ZHAW/HS26-27/Prototyping/SW11/Übung 11/Uebung 11 - Prototyping mit KI.pdf` (iCloud)

## Fakten (vom Chat geprüft, so übernehmen)
- **Übung 11** verlangte auf Moodle: Link zur deployten App und URL des GitHub-Repos (bei privatem Repo `mmeisterhans` und `bkuehnis` als Collaborators; unser Repo ist öffentlich). Zwischenergebnis, App musste nicht fertig sein; KI-Doku erst für die finale Abgabe (README Kap. 6). Frist Di 01.12.2026, 23:59. **Abgegeben am 01.12.2026 um 22:21** (Moodle-Bestätigung per Mail). Abgegeben: https://study-desk-mr.netlify.app und https://github.com/mat058/study-desk. Stand bei der Abgabe: AP 0–9 gemergt (PR #61–#65 um 21:42–21:54), 226 Tests, CI grün.
- **Demo-Konto** `demo@studydesk.example` hat Matteo am 01.12. um ca. 22:15 mit `seed.js --demo` angelegt. Die leere Zeile `DEMO_PASSWORT=` in `.env.example` hat Matteo selbst ergänzt (uncommittete Änderung im Arbeitsbaum, mit diesem Schritt committen).
- **Coaching W13** (gebucht für 09.12.) hat **nicht stattgefunden**. Der Ordner `coaching/` bleibt ungetrackt und wird nicht committet.
- **Usability-Test:** Am 16.12. war die Kleinklasse W14 (Präsenzpflicht). Der Prototyp war testbereit; der eigentliche, ausführliche Usability-Test findet **später** statt (Entscheid Matteo, 16.12.).
- **Autonomer Lauf:** 01.12., 16:45–ca. 21:30 (Opus 5.5, D38), Matteo im Gym. Prüfung und Merge durch Matteo ab 21:40, Merges 21:42–21:54. Danach Übung 11 abgegeben (22:21) und Demo-Konto angelegt.

## Auftrag

### Teil A – Aufräumen (zuerst)
1. Die ungetrackte Datei `.en.save` im Repo-Ordner (Editor-Sicherung vom 01.12., enthält vermutlich das Demo-Passwort) **nicht öffnen und nicht lesen**, nur löschen. Danach `*.save` in `.gitignore` (Abschnitt «Env») ergänzen.

### Teil B – Doku-Rückstand
2. **Verständnisfragen** → neue Datei `docs/04-prototype/verstaendnisfragen.md`: alle 21 Fragen (AP 3: 3, AP 4: 3, AP 5: 3, AP 6–9: 12, Wortlaut aus den Rezepten 03–05 und `2026-12-01_autonomer-lauf.md` §3). Pro Frage eine kurze Antwort (3–6 Sätze, einfach, Java/Python-Hintergrund) mit Codestelle als Link (`datei.js`, Funktionsname). Antworten **aus dem Code** ableiten, nicht raten. Oben ein Hinweis: «Antworten mit Claude Code (Sonnet 5.5) aus dem Code erarbeitet; Matteo geht jede Antwort durch und hakt sie ab». Pro Frage eine Spalte/Zeile «Von Matteo erklärt: ☐». Danach in Rezept 03, 04, 05 und in `autonomer-lauf.md` §3 auf die neue Datei verlinken; in README 3.4.2 einen Satz mit Link ergänzen.
3. **Nachbereitungs-Protokoll** → `docs/ki-einsatz.md` neuer Abschnitt «5a Autonomer Lauf AP 6–9: Nutzen, Kosten, Lehren» (zwischen §5 und §6): Zeiten (siehe Fakten), was der Agent allein gemacht hat, was Matteo danach prüfen und korrigieren musste (Reviewer-Befunde pro AP, Merge-Pannen #62 und leere Commits, Hook-Grenzen bei `.env.example`, Test-Konten, Demo-Konto), was offen blieb (12 Verständnisfragen erst am 16.12. beantwortet → ehrlich als Lehre: Verstehen hinkte dem Code hinterher), Nutzen (Mindestumfang 1,5 Wochen vor Plan). **Matteos Einschätzung:** Stelle Matteo zu Beginn **eine** Frage: «Deine Einschätzung zum autonomen Lauf in 2–3 Stichworten (würdest du es wieder so machen? was war der Aufwand danach?)» und übernimm seine Worte. Keine Zahlen erfinden (Kosten/Kontingent nur, wenn Matteo sie nennt). Kurzfassung (3–4 Sätze) mit Link in README Kap. 6.3.
4. **`docs/04-prototype/uebung11_abgabe.md`** neu: Anforderungen der Übung 11 (Kurzfassung), was abgegeben wurde (Links), wann (01.12., 22:21, Frist 23:59), Stand der App bei der Abgabe, Verweis auf `implementierungsplan.md` §2 (Mindestumfang) und `docs/ki-einsatz.md`.
5. **README «Testzugänge»:** Platzhalter ersetzen durch den Bereitstellungsweg: «Das Passwort steht im Abgabekommentar der finalen Abgabe auf Moodle; auf Anfrage per E-Mail an rotzemat@students.zhaw.ch.» (Passwort selbst nie ins Repo.)
6. **README 6.1** «Code: bisher nur Grundgerüst» ersetzen: Implementierung AP 0–9 mit Claude Code (Plan Opus, Umsetzung Sonnet, AP 6–9 autonom mit Opus), Verweis auf 3.4.2 und `docs/ki-einsatz.md` §5/§5a. 6.3 «Zwischenstand 25.11.» auf heute nachführen (ein Absatz zur Implementierung, ehrlich mit Grenzen).
7. **Status nachführen:** `implementierungsplan.md` §7 (Stand-Zeile: Demo-Konto erledigt, 09b erledigt, als Nächstes AP 10), `CLAUDE.md` «Current status / next steps», `docs/ai-log.md` (Eintrag Chat 16.12.: Rezept 09b, Fakten aus Moodle/Kursordner geprüft; Eintrag Claude Code für diese Session), `docs/ki-einsatz.md` §5 (Zeile 09b).

### Teil C – Foto (#57), nur mit Matteos Entscheid
8. Frag Matteo, welcher Weg gilt, **bevor** du etwas am Foto änderst:
   - (a) Er kennt die Quelle des Herbstwald-Fotos (z. B. Unsplash/Pexels mit freier Lizenz): Link + Fotograf in `docs/sources.md`, D35 mit Nachtrag schliessen, Foto bleibt.
   - (b) Er legt ein **eigenes Foto** ab (Pfad nennt er): auf 1920 px Breite verkleinern (`sips -Z 1920`), als `src/lib/assets/login-hintergrund.jpg` ersetzen, alte Datei in `docs/03-decide/mockup/assets/` als Mockup-Beleg behalten oder entfernen (Matteo fragen), `docs/sources.md` («eigenes Foto, Matteo Rotzer, Ort, Datum»), Nachtrag D35, Screenshot Login Desktop + 375 px nach `docs/04-prototype/screenshots/2026-12-16_09b_login-neues-foto.jpg`.
   - Sagt Matteo «später»: Teil C auslassen, #57 bleibt offen.

### Teil D – Abschluss
9. `npm run lint` und `npm test` (müssen grün bleiben), `/doku-check`.
10. Branch `docs/nachbereitung`, kleine Commits (Conventional Commits auf Deutsch), z. B. `chore: Editor-Sicherungen ignorieren`, `docs: Verständnisfragen AP 3–9 beantwortet (#38)`, `docs: Nachbereitung autonomer Lauf, Übung 11, Testzugänge (#38)`, ggf. `fix: eigenes Foto als Login-Hintergrund (#57)`. Geänderte getrackte Dateien mit `git add -u` (enthält Matteos Zeile in der Beispiel-Umgebungsdatei), neue Dateien einzeln; `coaching/` nicht hinzufügen.
11. `pr-reviewer` (D28), Bericht nach `docs/extensions/2026-12-16_pr-reviewer-09b.md`. Dann Push und PR mit `gh pr create`, in der Beschreibung `Closes #38` (und `Closes #57` nur bei Teil C a/b). **Nicht mergen** – nur auf «merge #Nr» von Matteo, vorher `gh pr checks` grün.

## Modell und Werkzeuge
- **Kein Plan-Modus.** Reine Doku- und Aufräumarbeit ohne Architektur oder Sicherheitscode → **Sonnet 5.5** (D29: normale Arbeit, Code erklären). **Review:** Subagent `pr-reviewer` (Opus).
- **Abweichungen** mit Grund hier notieren: Die Session lief mit **Opus 5.5** statt Sonnet 5.5 (Modell vor dem Start nicht umgestellt). Für reine Doku unkritisch, nur teurer; in `ki-einsatz.md` §5 und im KI-Log vermerkt.
- **Commands/Skills:** `/doku-check` (Platzhalter-Suche in README und `SCREENSHOTS.md`), Subagent `pr-reviewer`.

## Akzeptanzkriterien
- [ ] `.en.save` gelöscht, `*.save` ignoriert
- [ ] 21 Verständnisfragen mit Antwort und Codestelle, verlinkt aus Rezepten, Lauf-Übersicht und README
- [ ] §5a in `ki-einsatz.md` mit Matteos eigenen Stichworten; Kurzfassung in README 6.3
- [ ] `uebung11_abgabe.md` vorhanden
- [ ] README «Testzugänge» ohne Platzhalter, README 6.1/6.3 aktuell
- [ ] Plan §7, CLAUDE.md, KI-Log, ki-einsatz §5 nachgeführt
- [ ] Foto: Weg a/b umgesetzt oder bewusst verschoben
- [ ] Lint + Tests grün, `pr-reviewer`-Bericht abgelegt, PR mit `Closes #38` offen (nicht gemergt)

## Ergebnis & eigene Anpassungen
- **Umgesetzt (16.12., Branch `docs/nachbereitung`):** Teil A (`.en.save` ungelesen gelöscht, `*.save` ignoriert, Matteos Zeile `DEMO_PASSWORT=` committet), Teil B (21 Verständnisfragen in `docs/04-prototype/verstaendnisfragen.md`, verlinkt aus 03, 04, 05, Lauf-Übersicht und README 3.4.2; `ki-einsatz.md` §5a; `uebung11_abgabe.md`; README Testzugänge, 6.1, 6.3; Plan §7, CLAUDE.md, KI-Log, `ki-einsatz.md` §5).
- **Matteos Antworten zu Beginn:** (1) Einschätzung zum autonomen Lauf: «Wieder, aber enger begleitet» (Auswahl aus drei Vorschlägen). (2) Foto: «das ist nur ein test bild werde es noch ändern» → **Teil C verschoben**, #57 bleibt offen; Hinweis in `CLAUDE.md` und als Kommentar in #57.
- **Prüfung:** `npm run lint` sauber, `npm test` 226 grün; Zeilennummern der Codestellen gegen den Code geprüft; `/doku-check`: keine neuen Platzhalter, offen bleiben u. a. README 3.4.2 «Vorgehen bei der Implementierung», 3.5 (Usability-Test später), Getestete Version (AP 11), Screenshot Demo-Dashboard.
- **Review `pr-reviewer`:** Bericht `docs/extensions/2026-12-16_pr-reviewer-09b.md`.
