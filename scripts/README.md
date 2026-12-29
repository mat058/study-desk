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

### Demo-Konto (`--demo`, AP 9)

```bash
node --env-file=.env scripts/seed.js --demo
```

Vorher in der Umgebungsdatei eine Zeile `DEMO_PASSWORT=…` eintragen (in die Vorlage `.env.example` gehört sie ohne Wert). Nicht `DEMO_PASSWORT='…' node …` tippen: So landet das Passwort im Klartext in der Shell-History (`~/.zsh_history`).

- Legt das Konto `demo@studydesk.example` («Demo Studentin») an, falls es noch nicht existiert, und füllt es danach mit denselben Modulen und Abgaben wie oben (ohne Duplikate). Mit `--reset` werden vorher die Module des Demo-Kontos samt Abgaben gelöscht.
- Das Passwort kommt nur aus `DEMO_PASSWORT` in der Umgebungsdatei (mindestens 8 Zeichen, dieselben Regeln wie bei der Registrierung), wird als scrypt-Hash gespeichert und nie ausgegeben. Ein bestehendes Demo-Konto wird nicht verändert – das Passwort ändert sich also nicht bei einem zweiten Lauf.
- Das Passwort gehört nicht ins öffentliche Repository; im README steht nur der Bereitstellungsweg (Projektübersicht «Testzugänge»).

## pruefe-db.js

Prüft `src/lib/server/db.js` gegen die echte MongoDB (Atlas), weil die Vitest-Tests nur eine Fake-Datenbank nutzen.

```bash
node --env-file=.env scripts/pruefe-db.js
```

- Arbeitet nur mit einer eigenen Test-userId (`pruefskript-<Zeitstempel>`), echte Daten bleiben unberührt; am Ende wird alles aufgeräumt.
- Schritte: Modul anlegen, lesen, ändern, Abgabe anlegen, fremde userId bekommt `null`, ungültige ID ergibt `null`, Modul löschen löscht die Abgabe mit, 25 gleichzeitige Import-Reservierungen (genau 20 gelingen, 10f), Einstellungen mit zwei Test-Konten (Name ändern, andere Sessions beenden, Konto löschen, das zweite bleibt, 10o), Aufräumen.
- Ausgabe pro Schritt `OK` oder `FEHLER`; nach dem ersten Fehler werden die weiteren Schritte übersprungen, aufgeräumt wird immer. Zugangsdaten werden aus Fehlermeldungen entfernt. Exit-Code 1 bei einem Fehler.
- `db.js` importiert `$app/env/private` (gibt es nur in SvelteKit). Ein Node-Hook im Skript leitet diesen Import auf `scripts/pruefe-db-env.js` um, das `DB_URI` und `DB_NAME` aus der Umgebung liest. Braucht Node 22.15 oder neuer.

## loesche-test-user.js

Löscht die genannten Test-Konten samt Modulen, Terminen, Sessions und Import-Zählern (#117). Der Monatszähler der Importe bleibt.

```bash
node --env-file=.env scripts/loesche-test-user.js ap10n-test@example.com
```

Nimmt nur Adressen mit `@example.com` oder `@test.com`; echte Konten lassen sich damit **nicht** löschen. Das macht man selbst in der App unter «Einstellungen» (10o). Die Löschregel für beide steht in `src/lib/server/konto-loeschen.js` (mit Vitest-Test).

## kopiere-db.js

Einmaliges Skript für den Umzug der Datenbank (`docs/05-validate/2026-12-29_db-umzug.md`). Liest nur aus der alten Datenbank und bricht ab, wenn die neue schon Daten enthält.

## messe-tempo.js

Misst die Antwortzeit von Dashboard, Termine, Modul und Statuswechsel an einer **laufenden** App (#78), je 10 Aufrufe, Median. Braucht keine Umgebungsdatei, nur die App:

```bash
npm run build && npx vite preview --host 127.0.0.1 --port 5174
node scripts/messe-tempo.js einrichten /tmp/mess-zustand.json   # einmal: Test-Konto ap10n-test@example.com
node scripts/messe-tempo.js messen /tmp/mess-zustand.json
```

Die Zustandsdatei enthält Passwort und Session des Test-Kontos und gehört nicht ins Repo. Messwerte: `docs/05-validate/2026-12-29_tempo-messung.md`.

Für Netlify-Previews (nur angemeldet erreichbar) gibt es `messe-tempo-browser.js`: in die Konsole der DevTools einfügen. Anleitung in derselben Messdatei.
