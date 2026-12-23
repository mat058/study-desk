# Review-Subagent `pr-reviewer` zu 10j Teil A (23.12.2026)

Zusammenfassung des Berichts (Urteil: «erst nachbessern, aber nur die Doku», im Code kein Blocker; 476 Tests grün).

| Befund | Umgang |
|---|---|
| M1 README 3.4.2 nicht nachgeführt | behoben |
| S1 Eins-zu-eins galt nicht bei gleichem Titel | behoben, mit Test |
| S2 Eine doppelte Zeile nahm einer anderen den Treffer weg | behoben, mit Test |
| S3 Etiketten hingen an Anzeigetexten | behoben (`doppelt`, `vergangen`) |
| S4 «Uhrzeit offen» mit zwei verschiedenen Regeln | eine Regel (nur Prüfungen) |
| S5 `findeAehnliche` schwer zu erklären | als Stufenliste in `ordneGespeicherteZu` neu geschrieben |
| S6 Start wird Screenreadern vielleicht doppelt angesagt | gelassen: Ein neu eingefügter Live-Bereich wird in der Regel nicht angesagt; nicht mit Screenreader geprüft |
| S7 Datenschutz-Zeile nicht mit dem Dateifeld verknüpft | behoben |
| S8 PDF neben der Fläche öffnete der Browser | behoben (im Browser nur mit nachgestelltem Ereignis geprüft) |
| S9 Gewichtung ohne JavaScript | in D51 bei den Grenzen |
| S10–S13 Quellen, Satz in 4.1.3, Datenmodell, D51 | behoben |
