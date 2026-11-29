#!/bin/bash
# Legt die drei neuen Issues für Übung 11 an (aus der Mockup-Prüfung vom 29.11.2026).
# Ausführen im Repo: bash scripts/issues-uebung11.sh   (braucht gh CLI, angemeldet)
set -e
REPO="mat058/study-desk"

gh issue create --repo "$REPO" \
  --title "feat: Feedback-Komponente (Toast) für Erfolg und Fehler" \
  --label "feature" --label "prio: must" --label "usability" --milestone "4 Prototype" \
  --body "Übung 11 verlangt sichtbares Feedback. Befund 6 aus der Mockup-Prüfung (M06): Nach «Speichern» gab es keine Rückmeldung. Siehe docs/03-decide/mockup-review/README.md.

**Akzeptanzkriterien**
- [ ] Wiederverwendbare Komponente in src/lib/components
- [ ] Varianten Erfolg (grün) und Fehler (rot), nicht nur über Farbe erkennbar
- [ ] Wird nach jeder Form Action angezeigt
- [ ] Verschwindet automatisch oder per Klick
- [ ] Screenshot in docs/04-prototype/screenshots/"

gh issue create --repo "$REPO" \
  --title "chore: CI-Workflow mit GitHub Actions (Lint, Tests, Build)" \
  --label "erweiterung" --milestone "4 Prototype" \
  --body "Automatische Prüfung bei jedem Push und Pull Request.

**Akzeptanzkriterien**
- [ ] .github/workflows/ci.yml läuft bei Push und Pull Request auf main
- [ ] Schritte: npm ci, Lint, Tests (Vitest), Build
- [ ] Prettier-Check ist grün (Doku-Dateien formatieren oder ausnehmen)
- [ ] Screenshot des grünen Durchlaufs und Beschreibung in README 4.2"

gh issue create --repo "$REPO" \
  --title "docs: AGENTS.md und KI-Einsatz-Notizen für Kap. 6" \
  --label "docs" --label "ki" --milestone "4 Prototype" \
  --body "Übung 11 empfiehlt eine AGENTS.md und laufende Notizen zum KI-Einsatz.

**Akzeptanzkriterien**
- [x] AGENTS.md mit den wichtigsten Regeln, verweist auf CLAUDE.md
- [x] docs/ki-einsatz.md mit konkreten Situationen (gut / nicht gut / Reaktion)
- [ ] Abschnitt 5 (Implementierung) nach jedem Arbeitspaket ergänzt
- [ ] README Kap. 6 am Projektende daraus ausformuliert"

echo "Fertig. Nummern der neuen Issues stehen oben."
