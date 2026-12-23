# Review-Subagent `pr-reviewer` zu 10j Teil C (23.12.2026)

Modell: Opus · Stand: Branch `feat/termin-details`, verglichen mit `origin/main`.

**Urteil:** bereit für PR, nichts muss zwingend behoben werden. Lint, 503 Tests und Build liefen beim Reviewer selbst; Browser und HTTP-Angriffe hat er nicht nachgestellt.

| Befund | Umgang |
|---|---|
| README nannte noch 492 Tests | behoben |
| 375-px-Bild zeigt die Ansicht ohne JavaScript, das stand nicht in der README | Legende ergänzt |
| `abgabe?.moduleId !== modul._id` deckt zwei Fälle ab und ist schwer zu erklären | ausgeschrieben |
| Überlange Kommentarzeile im Modul-Space | umgebrochen |
| Klasse `.notiz` galt auch für Ort und Bewertung | in `.zusatz` umbenannt, Kopfkommentar ergänzt |
| 375 px mit JavaScript nicht belegt, «Speichern» auf dem Bild abgeschnitten | offen: Matteo prüft es beim Preview-Test |

**Drei Fragen an Matteo**
1. Jemand schickt an `?/angaben` zusätzlich `titel=Neu` und `status=erledigt`. Wo fallen diese Felder weg, und warum ist das sicherer, als sie einzeln zu verbieten?
2. Warum steht `termin=<id>` in der Adresse der Action, obwohl die ID schon als verstecktes Feld mitgeht?
3. Warum läuft die Action nach `nichtGefunden(...)` nicht weiter, obwohl dort kein `return` steht?
