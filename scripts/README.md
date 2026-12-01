# scripts/

Hilfsskripte, die nicht Teil der App sind.

## seed.js (Testdaten)

Legt für ein **bestehendes Konto** (zuerst in der App registrieren) die fünf Module aus dem Mockup M07 an: Prototyping, Mathematik, Requirements Engineering, Datenanalyse, Englisch, alle HS26, je mit eigener Farbe. Die Dozierenden sind erfundene Platzhalter. Seit AP 6 kommen zwölf Abgaben wie im Mockup M04 dazu (Übung 4, Serie 7, Zwischenprüfung, Mockups Figma …), mit Daten **relativ zu heute** (−10 bis +25 Tage): Es gibt also immer überfällige, heutige, spätere und erledigte Abgaben.

```bash
node --env-file=.env scripts/seed.js <email>
node --env-file=.env scripts/seed.js <email> --reset
```

- Ohne `--reset` werden nur fehlende Module und Abgaben angelegt: Das Skript läuft beliebig oft ohne Duplikate (Module: Kürzel und Semester; Abgaben: Titel und Modul).
- `--reset` löscht vorher alle Module dieses Kontos samt ihren Abgaben, die Daten anderer Konten bleiben unberührt.
- Benutzt nur `db.js` und dieselbe Validierung wie die App; gibt nie `DB_URI` aus. Abgaben kommen mit AP 6 dazu, das Demo-Konto mit Beispieldaten mit AP 9.
- Hook und Hilfsfunktion für den Datenbankzugriff stehen in `scripts/hilfen.js` (gemeinsam mit `pruefe-db.js`).

## pruefe-db.js

Prüft `src/lib/server/db.js` gegen die echte MongoDB (Atlas), weil die Vitest-Tests nur eine Fake-Datenbank nutzen.

```bash
node --env-file=.env scripts/pruefe-db.js
```

- Arbeitet nur mit einer eigenen Test-userId (`pruefskript-<Zeitstempel>`), echte Daten bleiben unberührt; am Ende wird alles aufgeräumt.
- Schritte: Modul anlegen, lesen, ändern, Abgabe anlegen, fremde userId bekommt `null`, ungültige ID ergibt `null`, Modul löschen löscht die Abgabe mit, Aufräumen.
- Ausgabe pro Schritt `OK` oder `FEHLER`; nach dem ersten Fehler werden die weiteren Schritte übersprungen, aufgeräumt wird immer. Zugangsdaten werden aus Fehlermeldungen entfernt. Exit-Code 1 bei einem Fehler.
- `db.js` importiert `$app/env/private` (gibt es nur in SvelteKit). Ein Node-Hook im Skript leitet diesen Import auf `scripts/pruefe-db-env.js` um, das `DB_URI` und `DB_NAME` aus der Umgebung liest. Braucht Node 22.15 oder neuer.
