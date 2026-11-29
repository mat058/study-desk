#!/bin/bash
# Ergänzt Akzeptanzkriterien in bestehenden Issues (Befunde der Mockup-Prüfung vom 29.11.2026, D22–D26).
# Hängt den Text an die bestehende Beschreibung an. Nur einmal ausführen: bash scripts/issues-ak-ergaenzen.sh
set -e
REPO="mat058/study-desk"
ergaenze() { # $1 = Issue-Nummer, $2 = Text
  alt=$(gh issue view "$1" --repo "$REPO" --json body -q .body)
  gh issue edit "$1" --repo "$REPO" --body "$alt

**Ergänzt am 29.11.2026 (Mockup-Prüfung, docs/03-decide/mockup-review/README.md):**
$2" >/dev/null
  echo "  + #$1 ergänzt"
}

ergaenze 36 "- [ ] Collection \`sessions\` für den Login (D25), Indizes: \`users.email\` eindeutig, \`sessions.expiresAt\` als TTL"

ergaenze 37 "- [ ] Layout-Gruppen \`(auth)\` ohne Sidebar und \`(app)\` mit Sidebar (D26)
- [ ] Sidebar ist eine Komponente für alle Seiten (Befund 2b)
- [ ] Aktiver Menüpunkt wird aus der aktuellen Route abgeleitet, auch auf Unterseiten (Befund 2a)
- [ ] Icons (Lucide, docs/03-decide/mockup-review/icons) ohne Hintergrund-Kachel (Befund 2)
- [ ] Sidebar zeigt nur Bereiche, die es schon gibt (D26)"

ergaenze 16 "- [ ] Nach der Registrierung zeigt das Dashboard den Leer-Zustand wie Mockup M19: Notenschnitt «–», Hinweis «Noch keine Abgaben …», Karte «+ Modul hinzufügen» führt zum Modul-Formular (Befund 3, D23)"

ergaenze 22 "- [ ] Erfolgsmeldung über die Toast-Komponente (#48) (Befund 6)
- [ ] Ausgefüllte Werte in normaler Textfarbe, nur Platzhalter grau (Befund 7)"

ergaenze 29 "- [ ] Anzeige «X von Y Einträgen» passend zum Filter (Befund 4)"

ergaenze 31 "- [ ] Überfällige Abgaben zusätzlich mit Badge «Überfällig», nicht nur über die Farbe erkennbar (Befund 5)"

echo "Fertig."
