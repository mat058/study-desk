# Review-Subagent `pr-reviewer` zu 10g Teil A (23.12.)

Originalbericht vor den Korrekturen. **Behoben danach:** M1 (mit Test), M2, S3, S4, S5 und die Doku-Punkte. **Bewusst offen:** S1 (Uhrzeit ohne Datum wird verworfen) und S2 («Alle auswählen» kreuzt auch vorhandene Einträge an, so im Rezept; in D48 genannt).

---

# Review 10g Teil A «Termin offen» (feat/termin-offen gegen main)

## 1. Urteil: erst nachbessern
Ein Punkt im Code (M1) und eine falsche Stelle im README (M2), beide klein. Der Rest ist solide.

Selbst ausgeführt: Prettier sauber, 386/386 Tests grün, Build ohne Warnungen. Keine Secrets im Diff. Keine Datei im Repo geändert; `coaching/` ist untracked und nicht im Diff. Nicht geprüft: Browser, echte KI, Netlify.

## 2. Muss behoben werden

**M1 – Doppelte Einträge mit Datum werden nicht mehr erkannt, wenn die KI verschiedene Wochen liefert**
`src/lib/import.js:73` und `:78-91`, Wirkung in `:139-140`
- `haengeWocheAn` läuft vor der Duplikat-Prüfung und ändert auch Titel mit gleichem Datum.
- Mit den echten Funktionen nachgestellt: «Bericht», 10.01.2027, Woche 3 und nochmals Woche 14. Ergebnis: «Bericht (Woche 3)» und «Bericht (Woche 14)», beide angekreuzt, kein Hinweis.
- Bei gleicher Woche greift «Doppelt in dieser Liste» weiterhin.
- Realistisch, wenn ein Programm dieselbe Abgabe bei der Ankündigung und beim Termin nennt. Das widerspricht D48 («innerhalb einer Liste nur gleicher Titel mit gleichem Datum») und ist ein Rückschritt gegenüber 10f.
- Vorschlag: keine Woche anhängen, wenn eine andere Zeile denselben Titel und dasselbe, nicht leere Datum hat. Test mit verschiedenen Wochen dazu.

**M2 – README zeigt ein Verhalten, das es nicht mehr gibt**
`README.md:351` (Bild `10f_03`): «Fehler in einer Zeile (Quick Check ohne Datum und Uhrzeit); nichts wurde gespeichert».
- Genau dieser Fall wird jetzt als «Termin offen» gespeichert.
- Entweder ein neues Bild (Prüfung mit Datum, ohne Uhrzeit) oder die Zeile klar als «Stand 10f, seit 10g kein Fehler mehr» kennzeichnen. Gleiches bei `docs/SCREENSHOTS.md:105`.

## 3. Sollte verbessert werden

**Verhalten**
- **S1 – Uhrzeit geht still verloren:** Eine Import-Zeile ohne Datum zeigt trotzdem eine Uhrzeit, bei Nicht-Prüfungen «23:59» (Screenshot `10g_01`, Gruppenpräsentation). `validierung.js:85-94` leert sie beim Speichern. Kennt das PDF nur die Uhrzeit, ist sie weg. Einfachste Lösung: Hinweistext in `import.js:26` ergänzen, z. B. «Ohne Datum: wird ohne Uhrzeit als ‹Termin offen› gespeichert».
- **S2 – «Alle auswählen» kreuzt auch «Schon im Modul vorhanden» an** (`import/+page.svelte:26-30`). `waehleNeueDuplikateAb` lässt diese Zeilen durch, weil sie als bewusst gewählt gelten. Ein Klick beim zweiten Import speichert alles doppelt. Das entspricht dem Rezept, ist aber eine Falle. Entscheid für Matteo: Duplikate auslassen oder so lassen und in D48 nennen.

**Verständlichkeit für Matteo**
- **S3 – `datum.js:59`:** `(a.datum === '') - (b.datum === '')` subtrahiert Booleans, das geht in Java nicht. Einfacher:
  ```js
  if (a.datum === '' && b.datum === '') return 0;
  if (a.datum === '') return 1;
  if (b.datum === '') return -1;
  ```
- **S4 – `import.js:167-177`:** `sucheGespeicherte` gibt eine Funktion zurück (Closure). Einfacher wäre `istGespeichert(zeile, vorhandene)` mit einem `vorhandene.some(...)`. Bei höchstens 60 Zeilen braucht es keine Map.
- **S5 – `validierung.js:85`:** `pruefeFrist` verändert die übergebenen Objekte `fehler` und `werte`. Im Kommentar erwähnen.

**Doku**
- `docs/extensions/2026-12-23_pdf-import-messung.md:32`: «Duplikate werden nur bei gleichem Titel und Datum erkannt» ist seit D48 überholt.
- `README.md:333`: «5 bis 13 Sekunden», die Nachmessung ergab bis 13,8 s. Also «5 bis 14».
- `README.md:364`: Codestellen für 10g fehlen (`pruefeFrist`, `vergleicheNachFrist`, `deadlineZustand`, `AbgabeFormular.svelte`).
- Fehlermeldung bei Datum plus Häkchen und Dashboard-Text stehen nur im Rezept, nicht in README oder D48. Für den Dashboard-Text gibt es auch keinen Screenshot.
- `docs/prompts/10g_modul-aus-pdf.md:33-37`: Kriterien von Teil A noch nicht abgehakt.

**In der PR-Beschreibung nennen:** «(Woche N)» ist nur mit Unit-Tests belegt, nicht mit einem echten Lauf. Die neue Anweisung lief noch nicht auf Netlify. Beides steht ehrlich in der Messung.

## 4. Akzeptanzkriterien

| Kriterium | Stand | Beleg |
|---|---|---|
| 3DA: drei Einträge im Modul, zwei «Termin offen» | von mir nicht prüfbar | Messung: alle 3 gefunden; Logik `import.js:213-233` mit Test; Screenshot `10g_02` zeigt dasselbe mit dem fiktiven PDF |
| Nirgends überfällig, kein `NaN`, keine leeren Klammern | erfüllt (Code) | `abgaben.js:47`; `relativerTag` bekommt nur Abgaben mit Datum; `dashboard.js:147,178`; Tests |
| Datum nachtragen, Prüfung verlangt Uhrzeit | erfüllt | `validierung.js:85`, Test, Screenshot `10g_04` |
| Ohne Häkchen bleibt Datum Pflicht | erfüllt | `validierung.js:96-97`, Test |
| Tests grün, neue Tests in allen fünf Bereichen | erfüllt | 386 grün |
| Zusatz 1: Duplikat gegenüber gespeicherten | erfüllt | `import.js:157-177`, Tests für alle drei Fälle und `waehleNeueDuplikateAb` |
| Zusatz 2: Datum und Häkchen | erfüllt | `validierung.js:87-88`, Test. Mit JavaScript tritt der Fall normal nicht auf, weil das Datumsfeld gesperrt ist |
| Zusatz 3: Dashboard-Text | erfüllt (Code) | `(app)/+page.svelte:97-98`; Zähler getestet, Text nicht |
| Zusatz 4: Badge nach leerem Datum | erfüllt | `AbgabenTabelle.svelte:57`, `AbgabenKanban.svelte:37` |
| Zusatz 5: gleiche Titel ohne Datum, Woche | erfüllt, Nebenwirkung M1 | `import.js:78-91,137-140`, Tests, Nachmessung |

**Struktur und Sicherheit:** in Ordnung. DB-Zugriff nur in `db.js`, `getDeadlines` filtert weiter nach `userId`, fremde IDs ergeben 404. `terminOffen` landet nicht in der Datenbank. `woche` wird auf 1 bis 53 geprüft, bevor es in den regulären Ausdruck kommt. Die Sortierung in JavaScript statt MongoDB ist bei dieser Datenmenge vertretbar.

**Bedienbarkeit:** Badge mit Text statt nur Farbe, Checkbox mit Label, 44 px Höhe auf dem Handy.

## 5. Drei Fragen an Matteo
1. Warum wäre eine Abgabe mit `datum: ''` ohne die neue Zeile in `deadlineZustand` überfällig, und warum steht die Prüfung nach «erledigt»?
2. Warum gelten zwei «Quick Check» ohne Datum in derselben Liste nicht als doppelt, gegenüber einer gespeicherten Abgabe aber schon?
3. Was passiert ohne JavaScript, wenn man das Häkchen setzt und trotzdem ein Datum einträgt? Wer entscheidet, und wozu dient `mitJs`?

**Vor dem Merge:** M1 mit Test und M2. S1 und S3 sind schnell mitgemacht. S2 braucht einen Entscheid von Matteo.
