# scripts/

Hilfsskripte, die nicht Teil der App sind, z. B. `seed.js` (Testdaten in die MongoDB laden), sobald das Datenmodell steht.

## pruefe-db.js

Prüft `src/lib/server/db.js` gegen die echte MongoDB (Atlas), weil die Vitest-Tests nur eine Fake-Datenbank nutzen.

```bash
node --env-file=.env scripts/pruefe-db.js
```

- Arbeitet nur mit einer eigenen Test-userId (`pruefskript-<Zeitstempel>`), echte Daten bleiben unberührt; am Ende wird alles aufgeräumt.
- Schritte: Modul anlegen, lesen, ändern, Abgabe anlegen, fremde userId bekommt `null`, ungültige ID ergibt `null`, Modul löschen löscht die Abgabe mit, Aufräumen.
- Ausgabe pro Schritt `OK` oder `FEHLER`; nach dem ersten Fehler werden die weiteren Schritte übersprungen, aufgeräumt wird immer. Zugangsdaten werden aus Fehlermeldungen entfernt. Exit-Code 1 bei einem Fehler.
- `db.js` importiert `$app/env/private` (gibt es nur in SvelteKit). Ein Node-Hook im Skript leitet diesen Import auf `scripts/pruefe-db-env.js` um, das `DB_URI` und `DB_NAME` aus der Umgebung liest. Braucht Node 22.15 oder neuer.
