# Verständnisfragen AP 3–9

> Antworten mit Claude Code (Opus 5.5, Rezept 09b, 16.12.2026) aus dem Code erarbeitet; Matteo geht jede Antwort durch und hakt sie ab. **Stand 16.12.2026: alle 21 Antworten von Matteo durchgegangen und abgehakt.**
> Das Rezept sah Sonnet 5.5 vor; die Session lief mit Opus 5.5 (Abweichung im Rezept 09b notiert).
> Fragen 22–24 gehören zu 10a, **Fragen 25–28 zu 10b** (noch nicht abgehakt).

Diese Datei hält fest, dass ich die wichtigen Stellen aus dem Code von StudyDesk (AP 3 bis AP 9) nicht nur blind übernommen habe, sondern wirklich nachvollzogen habe – vor allem nach dem autonomen Lauf, wo vieles auf einmal reinkam. Bei jeder Frage habe ich kurz in eigenen Worten notiert, was für mich der Knackpunkt ist, damit ich es bei Rückfragen oder im Video auch frei erklären kann.

Die Fragen stammen aus den Reviews des Subagents `pr-reviewer`: AP 3 aus [Rezept 03](../prompts/03_login.md), AP 4 aus [Rezept 04](../prompts/04_toast.md), AP 5 aus [Rezept 05](../prompts/05_module.md), AP 6–9 aus [autonomer Lauf §3](../organisation/2026-12-01_autonomer-lauf.md). Codestellen mit Zeilennummern beziehen sich auf den Stand vom 16.12.2026 (`main` nach PR #67).

Vergleiche mit Java/Python stehen dort, wo sie helfen.

---

## AP 3 – Login (D25, D34)

### 1. Warum genügt SHA-256 für die Session-ID, während das Passwort scrypt braucht?
Ein Passwort ist von einem Menschen gewählt und darum ratbar («Sommer2026!»). Wer gestohlene Hashes hat, probiert Millionen Kandidaten durch – scrypt macht jeden Versuch absichtlich teuer (128 MiB Speicher, ca. 160 ms). Die Session-ID dagegen erzeugt der Server mit `randomBytes(32)`: 256 Bit Zufall, da gibt es nichts zu raten, auch mit einem schnellen Hash nicht. SHA-256 sorgt nur dafür, dass jemand mit Lesezugriff auf die Datenbank die echte ID (die im Cookie steht) nicht kennt und keine Session übernehmen kann. Ein teurer Hash würde hier nur jede Anfrage verlangsamen, weil der Hook die ID bei **jeder** Anfrage hasht.

Codestelle: [`auth.js`](../../src/lib/server/auth.js) `neueSessionId` und `hasheSessionId` (Z. 103–113), `rechneScrypt` (Z. 33–36).

- [x] Von Matteo erklärt
  > Merkpunkt für mich: Zufall von `randomBytes(32)` kann man nicht erraten, darum reicht SHA-256 (und ist schön schnell bei jedem Request). Bei Passwörtern muss scrypt bremsen.

### 2. Warum rechnet der Login bei unbekannter E-Mail gegen einen Attrappen-Hash?
Ohne Attrappe würde der Login bei unbekannter E-Mail sofort «falsch» melden, bei bekannter E-Mail aber erst nach ca. 160 ms scrypt. An dieser Zeitdifferenz könnte ein Angreifer ablesen, welche E-Mails registriert sind – obwohl die Meldung gleich lautet (US-02). Darum nimmt der Login bei fehlendem User `ATTRAPPEN_HASH` und rechnet trotzdem scrypt. Die Attrappe muss dasselbe Format und dieselben Kosten haben wie ein echter Hash, sonst bräche `pruefePasswort` vorher ab oder rechnete kürzer.

Codestelle: [`login/+page.server.js`](../../src/routes/(auth)/login/+page.server.js) Z. 23–28; [`auth.js`](../../src/lib/server/auth.js) `ATTRAPPEN_HASH` (Z. 68–78).

- [x] Von Matteo erklärt
  > Timing-Angriff vermeiden: Wenn unbekannte Mail sofort zurückkommt, merkt man am Tempo wer ein Konto hat. Darum rechnet er einfach mit dem Dummy-Hash mit.

### 3. Warum steht die Login-Pflicht im Hook und nicht nur im Layout?
In SvelteKit läuft ein Layout-`load` **nicht** vor einer Form Action. Ein POST auf `/module/neu` würde also die Action ausführen, ohne dass das Layout je prüft, ob jemand angemeldet ist. Der Hook `handle` läuft dagegen bei **jeder** Anfrage zuerst – vergleichbar mit einem Servlet-Filter in Java oder einer Middleware in Flask/Django. Er setzt `locals.user` und leitet für alle Routen der Gruppe `(app)` ohne User auf `/login` um. Das `load` im `(app)`-Layout prüft nur noch als zweites Netz.

Codestelle: [`hooks.server.js`](../../src/hooks.server.js) `handle` (Z. 13–30); [`(app)/+layout.server.js`](../../src/routes/(app)/+layout.server.js).

- [x] Von Matteo erklärt
  > Wichtiges Detail gemerkt: Layout-`load` läuft nicht bei Form Actions! Hook ist wie ein Filter ganz vorne und fängt auch POSTs ab.

---

## AP 4 – Toast und Flash-Meldungen (D30, D36)

### 4. Warum reicht `return` aus der Action nicht, wenn danach `redirect` folgt?
Eine Action endet bei Erfolg mit `redirect(303, …)` (Post/Redirect/Get). Der Browser stellt danach eine **neue** GET-Anfrage auf die Zielseite. Was die Action mit `return` zurückgegeben hätte, gehört zur alten POST-Antwort und ist bei der neuen Anfrage nicht mehr da. Darum legt die Action die Meldung vorher mit `setzeFlash` in ein Cookie; der Browser schickt es bei der nächsten Anfrage mit. Ausserdem wirft `redirect()` eine Ausnahme – Code nach dem Aufruf läuft gar nicht mehr, ein `return` danach würde nie erreicht.

Codestelle: [`login/+page.server.js`](../../src/routes/(auth)/login/+page.server.js) Z. 30–32; [`flash.js`](../../src/lib/server/flash.js) `setzeFlash` (Z. 58–64).

- [x] Von Matteo erklärt
  > PRG-Pattern: Nach dem `redirect` kommt ein neuer GET-Request, also hilft `return` nicht mehr – und `redirect` wirft eh und bricht ab. Cookie überbrückt das.

### 5. Warum löscht `liesFlash` das Cookie vor der Prüfung, und warum braucht `delete` dieselben Optionen wie `set`?
`liesFlash` löscht das Cookie, sobald es da ist – auch wenn der Inhalt kaputt oder manipuliert ist. Sonst bliebe ein ungültiges Cookie liegen und würde bei jeder Anfrage neu gelesen. Erst danach prüft `parseFlash` den Inhalt und gibt im Zweifel `null` zurück (keine Meldung statt Fehlerseite). Zum Löschen schickt der Server ein Cookie mit gleichem Namen und Ablauf in der Vergangenheit. Der Browser ersetzt aber nur ein Cookie mit **gleichem Namen, Pfad und Domain** – mit anderem `path` entstünde ein zweites Cookie, und das alte bliebe. Darum nutzen `set` und `delete` dieselbe Funktion `cookieOptionen()`.

Codestelle: [`flash.js`](../../src/lib/server/flash.js) `liesFlash` (Z. 66–74), `cookieOptionen` (Z. 19–25), `parseFlash` (Z. 38–56).

- [x] Von Matteo erklärt
  > Kaputtes Cookie sofort wegputzen damit es nicht endlos klemmt, und beim Löschen müssen `path` usw. exakt stimmen sonst löscht der Browser gar nix.

### 6. Warum erscheint der Toast bei einer neuen Meldung wieder, bei normaler Navigation nicht?
Der Toast merkt sich mit `offen = $state(true)`, ob er geschlossen wurde. Im Root-Layout steht er in `{#key data.flash}`: Liefert der `load` ein **neues** Meldungs-Objekt, baut Svelte den Toast komplett neu auf (wie ein neues Objekt mit `new` in Java), und `offen` ist wieder `true`. Das passiert nach der Weiterleitung aus einer Action und beim Neuladen der Seite: Dann läuft der Root-`load` neu und liefert die neue Meldung oder `null`. Bei einem normalen Link-Klick navigiert SvelteKit im Browser und führt den Root-`load` **nicht** neu aus – er hängt nur von Cookies ab, und Cookies verfolgt SvelteKit nicht als Abhängigkeit (nur `url`, `params`, `parent`, `depends`). `data.flash` bleibt dasselbe Objekt, `{#key}` reagiert nicht, und der Toast behält seinen Zustand: Ein geschlossener bleibt zu, ein noch offener (z. B. ein roter Fehler) bleibt sichtbar.

Codestelle: [`+layout.svelte`](../../src/routes/+layout.svelte) Z. 21–23; [`Toast.svelte`](../../src/lib/components/Toast.svelte) Z. 21–23.

- [x] Von Matteo erklärt
  > `{#key data.flash}` erzwingt einen Neuaufbau mit `offen = true` wenn ein neues Flash-Objekt kommt. Bei normaler Client-Navigation bleibt der State wie er ist.

---

## AP 5 – Module (D37)

### 7. Warum stürzt `modul.kuerzel` nach `nichtGefunden` nie mit «null» ab?
`nichtGefunden` ruft am Ende `redirect(303, '/module')` auf, und `redirect()` **wirft** eine Ausnahme (wie `throw` in Java/Python). Die Action bricht an dieser Stelle ab; SvelteKit fängt die Ausnahme und schickt die Weiterleitung. Die Zeile mit `modul.kuerzel` wird bei `modul === null` also nie erreicht. Darum braucht es nach `if (!modul) nichtGefunden(cookies);` kein `else` und keine weitere Prüfung.

Codestelle: [`module/[id]/bearbeiten/+page.server.js`](../../src/routes/(app)/module/[id]/bearbeiten/+page.server.js) `nichtGefunden` (Z. 16–22) und `loeschen` (Z. 62–73).

- [x] Von Matteo erklärt
  > Weil `redirect` throwt, ist nach `nichtGefunden` Schluss im Block. Spart verschachtelte `else`-Blöcke.

### 8. Was verhindert `ects=999` oder eine manipulierte Farbe per `curl`?
Mit `curl` umgeht man alles, was im Browser steht (`required`, `min`, `max`, die Farbauswahl). Entscheidend ist darum die Prüfung auf dem Server: `pruefeModul` lässt ECTS nur als ganze Zahl von 1 bis 30 zu und die Farbe nur, wenn sie in der festen Liste `WERTE.farbe` steht. Sonst antwortet die Action mit `fail(400, …)` und speichert nichts. In `db.js` kommen ausserdem nur erlaubte Felder in die Datenbank (`nurErlaubte`). Beim Anzeigen schützt `sichereFarbe` zusätzlich, falls doch ein fremder Wert in der Datenbank stünde.

Codestelle: [`validierung.js`](../../src/lib/validierung.js) `pruefeModul` (Z. 46–81); [`module.js`](../../src/lib/module.js) `sichereFarbe` (Z. 43–45).

- [x] Von Matteo erklärt
  > HTML-Attribute wie `min`/`max` sind nur für den Browser – per `curl` schickt man was man will. Darum `pruefeModul` auf dem Server + `nurErlaubte` + `sichereFarbe`.

### 9. Wo scheitert ein POST auf `loeschen` mit der ID eines fremden Moduls?
Zuerst im Hook: ohne Anmeldung kommt der POST gar nicht bis zur Action. Mit Anmeldung ruft die Action `db.getModule(locals.user.id, params.id)` auf. Die Abfrage sucht `{ _id, userId }` – das fremde Modul hat eine andere `userId`, also kommt `null` zurück. Dann folgt `nichtGefunden`: roter Toast «Modul nicht gefunden …» und Weiterleitung. Auch `deleteModule` selbst filtert noch einmal nach `userId`, es löscht also nie ein fremdes Modul. Der Angreifer erfährt nicht, ob die ID existiert.

Codestelle: [`module/[id]/bearbeiten/+page.server.js`](../../src/routes/(app)/module/[id]/bearbeiten/+page.server.js) `loeschen` (Z. 62–68); [`db.js`](../../src/lib/server/db.js) `getModule` (Z. 229–236), `deleteModule` (Z. 277–292).

- [x] Von Matteo erklärt
  > Immer `{ _id, userId }` mitgeben. Selbst wenn jemand die ID errät, kriegt er sie nicht gelöscht und sieht nicht mal ob sie existiert.

---

## AP 6 – Abgaben (D39)

### 10. Wie funktioniert der Status-Button ohne JavaScript (Formular pro Zeile, Action, `redirect`)?
Jede Zeile enthält ein eigenes kleines `<form method="POST" action="/abgaben?/status">` mit versteckten Feldern (ID, `von`, Filter) und einem Button. Ein Klick ist ein normales Absenden des Formulars – das kann jeder Browser ohne JavaScript. `?/status` wählt in SvelteKit die benannte Action `status`. Sie rechnet den nächsten Status, speichert ihn und antwortet mit `redirect(303, …)` zurück in dieselbe Liste; der `load` zeigt dann die geänderte Zeile.

Codestelle: [`AbgabenTabelle.svelte`](../../src/lib/components/AbgabenTabelle.svelte) Z. 71–88; [`abgaben/+page.server.js`](../../src/routes/(app)/abgaben/+page.server.js) Action `status` (Z. 63–90).

- [x] Von Matteo erklärt
  > Schöne Lösung ohne JS-Zwang: eigenes Formular pro Zeile, `?/status` ruft die Action und nach dem Speichern `redirect(303)` lädt frisch neu.

### 11. Warum schickt das Formular nur ID und `von`, nicht den neuen Status, und was passiert bei einem Doppelklick?
Wenn das Formular den neuen Status mitschickte, könnte man mit Entwicklerwerkzeugen einen beliebigen Wert einschleusen. Darum rechnet der Server selbst mit `naechsterStatus` aus dem **gespeicherten** Status (Offen → In Arbeit → Erledigt → Offen). `von` ist der Status, den der Browser angezeigt hat. Die Action ändert nur, wenn `von` noch dem gespeicherten Status entspricht. Beim Doppelklick hat der erste Klick den Status schon geändert, der zweite schickt noch das alte `von` – passt nicht mehr, also passiert nichts. Dasselbe gilt für einen veralteten zweiten Tab.

Codestelle: [`abgaben/+page.server.js`](../../src/routes/(app)/abgaben/+page.server.js) Z. 77–86; [`abgaben.js`](../../src/lib/abgaben.js) `naechsterStatus` (Z. 10–16).

- [x] Von Matteo erklärt
  > Server bestimmt den nächsten Zustand selber und prüft `von` gegen den aktuellen Stand – so kann man nicht spoofen und Doppelklicks überschreiben nix falsch.

### 12. Was verhindert eine fremde `moduleId` oder ein manipuliertes `filterModul`?
**`moduleId` beim Anlegen/Bearbeiten:** `createDeadline` und `updateDeadline` prüfen mit `modulGehoertUser`, ob das Modul dem angemeldeten User gehört; sonst geben sie `null` zurück, und das Formular zeigt «Bitte ein Modul wählen.». **`filterModul` (Adresse oder verstecktes Feld):** `waehleModulFilter` übernimmt den Wert nur, wenn er die ID eines **eigenen** Moduls ist, sonst gilt `'alle'`. Die Liste selbst kommt ohnehin nur aus `getDeadlines(userId)` – fremde Abgaben sind gar nie dabei.

Codestelle: [`db.js`](../../src/lib/server/db.js) `createDeadline` (Z. 319–337), `updateDeadline` (Z. 339–356); [`abgaben.js`](../../src/lib/abgaben.js) `waehleModulFilter` (Z. 43–45).

- [x] Von Matteo erklärt
  > `modulGehoertUser` prüft beim Schreiben und `waehleModulFilter` beim Filtern – alles was nicht zu meinem User gehört fliegt raus oder fällt auf `'alle'` zurück.

---

## AP 7 – Dashboard (D40)

### 13. Warum werden die Kennzahlen im Code und nicht in der Datenbank berechnet?
Ein Student hat höchstens einige Dutzend Abgaben – zwei einfache Abfragen (Module, Abgaben) holen alles, und das Zählen im Code ist schnell genug. Der grosse Vorteil: `kennzahlen`, `wochenbereich` usw. sind reine Funktionen mit `jetzt` als Parameter. Vitest kann sie mit festen Zeitpunkten testen (z. B. Sonntagnacht, Jahreswechsel), ohne Datenbank. Eine MongoDB-Aggregation wäre schwerer zu testen und zu erklären, und «überfällig» hängt von Datum **und** Uhrzeit in Zürcher Zeit ab – das ist im Code einfacher.

Codestelle: [`dashboard.js`](../../src/lib/dashboard.js) `kennzahlen` (Z. 30–46); [`(app)/+page.server.js`](../../src/routes/(app)/+page.server.js).

- [x] Von Matteo erklärt
  > Bei den Mengen hier reicht im Code rechnen locker, und mit `jetzt` als Parameter lassen sich die Funktionen super einfach mit Vitest testen.

### 14. Wo wäre «diese Woche» ohne Zeitzone falsch (Netlify rechnet in UTC)?
Der Server auf Netlify läuft in UTC, Zürich ist im Winter eine Stunde voraus (im Sommer zwei). Beispiel: Montag 00:30 in Zürich ist in UTC noch Sonntag 23:30. Würde der Code den Wochentag aus der Serverzeit nehmen, zählte das Dashboard in dieser Stunde noch die **alte** Woche – und «heute» und «überfällig» wären ebenso eine bis zwei Stunden lang falsch. Darum holt `wochenbereich` das heutige Datum über `heuteZuerich` (mit `Intl.DateTimeFormat` und `timeZone: 'Europe/Zurich'`) und rechnet den Wochentag aus diesem Datum, nicht aus der Serverzeit.

Codestelle: [`dashboard.js`](../../src/lib/dashboard.js) `wochenbereich` (Z. 14–22); [`datum.js`](../../src/lib/datum.js) `heuteZuerich` (Z. 37–41), `istUeberfaellig` (Z. 49–54).

- [x] Von Matteo erklärt
  > Klassiker auf Netlify: Server läuft UTC, wir sind in Zürich. Um Mitternacht rum verschiebt sich sonst Tag und Woche – `heuteZuerich` fängt das ab.

### 15. Warum kommt die `userId` nie in den Browser (`bereiteZeileAuf`)?
Alles, was ein `load` zurückgibt, landet als JSON im HTML der Seite und ist im Browser lesbar. `bereiteZeileAuf` baut darum ein neues Objekt nur mit den Feldern, die die Tabelle braucht (Titel, Datum, Labels, Zustand, Modul-Kürzel) – wie ein DTO in Java. Die `userId` ist nicht dabei: Sie ist intern, der Browser braucht sie nie, und jede Information weniger ist eine weniger, die man missbrauchen könnte. Ein Test prüft, dass die Zeile keine `userId` enthält.

Codestelle: [`abgaben.js`](../../src/lib/abgaben.js) `bereiteZeileAuf` (Z. 107–130); Test in [`abgaben.test.js`](../../src/lib/abgaben.test.js).

- [x] Von Matteo erklärt
  > Wie ein DTO: nur schicken was die UI wirklich braucht, `userId` hat im Client-JSON nichts verloren.

---

## AP 8 – Modul-Space (D41)

### 16. Wie führt derselbe Status-Button in Liste und Space an den richtigen Ort zurück, ohne dass eine fremde Adresse eingeschleust werden kann (`ruecksprungZiel`)?
Im Space gibt die Seite der Tabelle `zurueck="/module/<id>"` mit; das Formular schickt es als verstecktes Feld. In der Liste fehlt das Feld. Die Action ruft `ruecksprungZiel` auf: Die Funktion akzeptiert nur Text, der **genau** `/module/` plus 24 kleine Hex-Zeichen ist, **und** dessen ID zu einem eigenen Modul gehört. Alles andere – `https://boese.example`, `//boese.example`, fremde Module, Zeilenumbrüche – führt zurück in die gefilterte Liste (`filterAdresse`). So ist kein «Open Redirect» möglich.

Codestelle: [`abgaben.js`](../../src/lib/abgaben.js) `ruecksprungZiel` (Z. 72–79); [`module/[id]/+page.svelte`](../../src/routes/(app)/module/[id]/+page.svelte) Z. 21 und 64.

- [x] Von Matteo erklärt
  > Strenger Whitelist-Check für `zurueck`: nur `/module/` + 24 Hex-Zeichen eines eigenen Moduls, sonst zurück in die Liste – kein Open Redirect.

### 17. Warum zieht der Space die überfälligen von «Offen» ab, und warum gibt es dort beim Statuswechsel nie einen Toast?
**Kennzahlen:** Jede Abgabe soll in genau einer Karte zählen, damit Offen + Überfällig + Erledigt = Gesamt ergibt. `modulKennzahlen` fragt pro Abgabe `deadlineZustand` und zählt sie entweder als erledigt, überfällig oder offen (inkl. «in Arbeit»). **Toast:** Der Space übergibt den Filter `{ status: 'alle', … }`. `statusMeldung` setzt einen Toast nur, wenn die Zeile wegen des Filters aus der Liste fallen würde. Bei «Alle» bleibt jede Zeile sichtbar, also kommt `null` zurück – man sieht die Änderung direkt in der Zeile.

Codestelle: [`dashboard.js`](../../src/lib/dashboard.js) `modulKennzahlen` (Z. 109–120); [`abgaben.js`](../../src/lib/abgaben.js) `statusMeldung` (Z. 89–97); [`module/[id]/+page.svelte`](../../src/routes/(app)/module/[id]/+page.svelte) Z. 24.

- [x] Von Matteo erklärt
  > Zahlen gehen sauber auf (keine Doppelzählung), und im Space mit Filter «Alle» verschwindet nichts aus der Sicht, darum brauchts keinen Toast.

---

## AP 9 – CI und Demo-Konto (D42)

### 18. Was prüft die CI genau, und warum gehören keine echten Zugangsdaten in den Workflow?
Bei jedem Pull Request und jedem Push auf `main` startet GitHub Actions zwei Läufe (Node 22 und 24). Jeder installiert die Pakete genau nach `package-lock.json` (`npm ci`), prüft die Formatierung (`npm run lint`, Prettier), führt die Vitest-Tests aus (`npm test`) und baut die App (`npm run build`). Der Build verlangt `DB_URI`, verbindet sich aber nicht. Darum genügt ein Platzhalter mit der reservierten Domain `.invalid`. Echte Zugangsdaten würden im öffentlichen Repository stehen und wären sofort für alle sichtbar; die Tests brauchen sie auch nicht, weil `db.test.js` mit einer Fake-Datenbank arbeitet.

Codestelle: [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) Z. 1–4 und 35–48.

- [x] Von Matteo erklärt
  > Node 22 & 24, `npm ci`, Lint, Tests und Build – und `DB_URI` mit `.invalid` als Platzhalter, nie echte Secrets ins Repo.

### 19. Warum kommt das Demo-Passwort aus der Umgebungsdatei und nicht aus dem Code, dem README oder der Kommandozeile?
Code und README sind öffentlich auf GitHub – dort wäre das Passwort für alle lesbar. Auf der Kommandozeile (`seed.js --demo geheim123`) landet es in der Shell-History (`~/.zsh_history`) und ist für andere Prozesse in der Prozessliste sichtbar. Die Umgebungsdatei ist per `.gitignore` ausgeschlossen und bleibt lokal. `seed.js` liest `process.env.DEMO_PASSWORT`, prüft es mit denselben Regeln wie die Registrierung (`pruefeDemoPasswort`) und speichert nur den scrypt-Hash. Den Dozierenden gibt Matteo das Passwort über den Abgabekommentar auf Moodle.

Codestelle: [`scripts/seed.js`](../../scripts/seed.js) `demoKonto` (Z. 39–67); [`scripts/seed-daten.js`](../../scripts/seed-daten.js) `pruefeDemoPasswort` (Z. 134–144).

- [x] Von Matteo erklärt
  > Nicht in Git, nicht in der Shell-History und nicht in `ps`: über `.env` (`DEMO_PASSWORT`) rein und im Moodle-Kommentar für die Dozierenden.

### 20. Was würde in der CI passieren, wenn eine Seite schon beim Build (Prerendering) Daten aus `db.js` laden würde?
Beim Prerendering führt SvelteKit den `load` schon während `npm run build` aus und speichert die fertige HTML-Seite. Ein `load` mit `db.js` würde dann `holeDb()` aufrufen und versuchen, sich mit `DB_URI` zu verbinden. In der CI zeigt `DB_URI` auf `ci-platzhalter.invalid` – die Verbindung schlägt fehl, der Build bricht ab, und die CI wird rot. (Lokal ginge es, würde aber Daten eines Moments ins HTML einbacken.) Heute prerendert keine Seite: Alle Seiten brauchen den angemeldeten User und laufen bei jeder Anfrage auf dem Server; die Verbindung entsteht erst beim ersten Zugriff.

Codestelle: [`db.js`](../../src/lib/server/db.js) `holeDb` und `verbinden` (Z. 27–51); [`ci.yml`](../../.github/workflows/ci.yml) Z. 44–48.

- [x] Von Matteo erklärt
  > Prerendering beim Build würde mit `.invalid` knallen weil `holeDb()` verbinden will. Da alles user-spezifisch dynamisch läuft, passt das so wie es ist.

### 21. Du führst `seed.js --demo` ein zweites Mal mit einem anderen Passwort aus – mit welchem meldest du dich danach an?
Mit dem **ersten** Passwort. `demoKonto` sucht zuerst mit `getUserByEmail`, ob es `demo@studydesk.example` schon gibt. Wenn ja, gibt es «Passwort bleibt unverändert» aus und verwendet das bestehende Konto; `DEMO_PASSWORT` wird gar nicht gelesen. Um das Passwort zu ändern, müsste man das Konto zuerst löschen oder eine eigene Funktion zum Ändern bauen.

Codestelle: [`scripts/seed.js`](../../scripts/seed.js) `demoKonto` (Z. 40–45).

- [x] Von Matteo erklärt
  > Bleibt beim ersten Passwort – `demoKonto` überschreibt ein bestehendes Demo-Konto nicht einfach. Gut zu wissen vor dem Neu-Seeden vor dem Test und der Abgabe.

## 10a – Kanban (D43)

### 22. Wie bleibt man nach einem Klick auf den Status-Button im Kanban, obwohl Liste, Kanban und Modul-Space dieselbe Action `?/status` benutzen?
Der `StatusButton` schreibt die aktuellen Filter als versteckte Felder ins Formular – im Kanban also `ansicht=kanban` (und `modul=…`, falls gefiltert). Die Felder entstehen aus `filterParameter(filter)`, das nur Werte schreibt, die vom Standard abweichen. Die Action liest sie mit `leseFilter(daten, module)` wieder ein und prüft sie dabei (Benutzereingabe!). `ruecksprungZiel` baut daraus mit `filterAdresse` die Adresse `/abgaben?ansicht=kanban`; nur im Modul-Space gewinnt das Feld `zurueck`.

Codestelle: [`StatusButton.svelte`](../../src/lib/components/StatusButton.svelte) Z. 19–44; [`abgaben.js`](../../src/lib/abgaben.js) `leseFilter`, `filterParameter`, `filterAdresse` (Z. 68–96); [`+page.server.js`](../../src/routes/(app)/abgaben/+page.server.js) Action `status` (Z. 77–106).

- [x] Von Matteo erklärt
  > `StatusButton` gibt `ansicht=kanban` als Hidden-Field mit, und nach der Action baut `ruecksprungZiel` die URL wieder zusammen – ausser im Modul-Space, dort hat `zurueck` Vorrang.

### 23. Warum kann `leseFilter` sowohl `url.searchParams` als auch `FormData` lesen, und warum ist das wichtig?
Beide Objekte haben dieselbe Methode `.get(name)`. `leseFilter` ruft nur `params.get('status')`, `params.get('modul')` und `params.get('ansicht')` auf – welches Objekt dahinter steckt, ist egal (in Java wäre das ein gemeinsames Interface). Dadurch prüfen `load` (Adresse) und Action (Formular) die Benutzereingabe mit **demselben** Code: Was die Adresse nicht durchlässt (fremdes Modul, `status=hack`, `ansicht=xyz`), lässt auch das Formular nicht durch. Zwei getrennte Prüfungen könnten auseinanderlaufen.

Codestelle: [`abgaben.js`](../../src/lib/abgaben.js) `leseFilter` (Z. 71–78); Tests «leseFilter» in [`abgaben.test.js`](../../src/lib/abgaben.test.js).

- [x] Von Matteo erklärt
  > Beide haben `.get(...)` – dadurch läuft URL und FormData über dieselbe Validierung und man hat keine doppelten Regeln die irgendwann auseinanderlaufen.

### 24. Warum gibt es im Kanban keinen Status-Filter und nie einen Toast beim Statuswechsel – und warum braucht es dafür keinen Sonderfall in der Action?
Im Kanban *sind* die Spalten der Status; ein Status-Filter würde ganze Spalten leeren. Darum setzt `leseFilter` im Kanban immer `status = 'alle'`, egal was in der Adresse steht. Der Toast erscheint nach der bestehenden Regel nur, wenn eine Zeile wegen des Filters verschwindet (`statusMeldung`). Mit Status «alle» verschwindet nie eine Karte – sie wandert nur in die nächste Spalte –, also gibt `statusMeldung` automatisch `null` zurück. Die Action bleibt dieselbe wie für die Liste.

Codestelle: [`abgaben.js`](../../src/lib/abgaben.js) `leseFilter` (Z. 74) und `statusMeldung`; Test «zeigt im Kanban nie einen Toast» in [`abgaben.test.js`](../../src/lib/abgaben.test.js).

- [x] Von Matteo erklärt
  > Spalten sind ja schon der Status, darum `status = 'alle'` im Kanban. Und weil nix aus dem Filter rausfliegt, kommt von `statusMeldung` automatisch kein Toast – ganz ohne Extra-Logik in der Action.

## 10b – Status zurück, Suche, Typ-Filter, Sortierung (D44)

> Antworten mit Claude Code (Sonnet 5.5, 16.12.2026) aus dem Code erarbeitet; Matteo geht sie durch und hakt sie ab.

### 25. Warum rechnet der Server den Zielstatus selbst, und warum kennt `richtung` nur «zurueck» oder vorwärts?
Das Formular schickt nur die ID, den angezeigten Status (`von`), die Filter und beim Zurück-Knopf `richtung=zurueck` – nie den neuen Status. Der Browser ist nicht vertrauenswürdig: Mit den Entwicklertools oder `curl` kann jeder Formularfelder ändern. Würde das Formular `neuerStatus=…` mitschicken, könnte man beliebige Werte in die Datenbank schreiben oder Schritte überspringen. So gibt es nur zwei erlaubte Bewegungen, beide aus dem **gespeicherten** Status gerechnet: Genau `'zurueck'` ruft `vorherigerStatus` auf, alles andere (fehlt, `ZURUECK`, `hack`) fällt in den sicheren Standardfall «vorwärts» (`naechsterStatus`), wie vor 10b. Bei «Offen» ist das Ziel gleich dem aktuellen Status: Die Action speichert dann nichts. `von` schützt weiter vor Doppelklick und veraltetem Tab. In Java wäre das eine Whitelist (z. B. ein `enum`) statt eines freien Strings.

Codestelle: [`abgaben.js`](../../src/lib/abgaben.js) `vorherigerStatus`, `zielStatus` (Z. 18–33); [`+page.server.js`](../../src/routes/(app)/abgaben/+page.server.js) Action `status` (Z. 98–128); Tests «zielStatus» in [`abgaben.test.js`](../../src/lib/abgaben.test.js) (Z. 64–82).

- [x] Von Matteo erklärt
  > Client-Daten nie trauen – Zielstatus wird serverseitig berechnet und bei `richtung` greift nur exakt `'zurueck'`, sonst der sichere Vorwärts-Pfad.

### 26. Warum baut die Suche keine Regex aus der Eingabe, und warum führt Svelte `<script>` im Suchtext nicht aus?
Der Suchtext ist Benutzereingabe. Eine Regex daraus wäre gefährlich: `.*(` ist ungültig und würde einen Fehler werfen, böse Muster können den Server durch Backtracking lahmlegen (ReDoS), und in einer MongoDB-Abfrage mit `$regex` käme eine Injection dazu. `includes` auf kleingeschriebenem Text behandelt jedes Zeichen als normalen Text – es kann nichts schiefgehen. Gefiltert wird im Code, nicht in der Datenbankabfrage, also gibt es auch keinen Suchtext in einer Abfrage. Gegen Cross-Site-Scripting (XSS) schützt Svelte: Ausdrücke wie `{text}` und Attribute wie `value={wert}` werden automatisch maskiert (`<` wird zu `&lt;`), das Skript erscheint nur als Text im Suchfeld. Ausgeführt würde es nur mit `{@html …}`, und das nutzt 10b nirgends. Dazu kürzt `normalisiereSuche` auf 100 Zeichen. Im Browser geprüft mit `?q=<script>…</script><img onerror=…>`: Das Feld zeigt den Text, `window.__xss` blieb leer.

Codestelle: [`abgaben.js`](../../src/lib/abgaben.js) `normalisiereSuche`, `fuerVergleich`, `passtZurSuche` (Z. 84–124); [`+page.svelte`](../../src/routes/(app)/abgaben/+page.svelte) Suchfeld (Z. 66–75); Tests «Sonderzeichen … (keine Regex)» und «Suchtext unverändert als Text» in [`abgaben.test.js`](../../src/lib/abgaben.test.js).

- [x] Von Matteo erklärt
  > Keine dynamische Regex aus User-Input (kein ReDoS, keine Crashs, kein `$regex`-Stress), und Svelte escapet `{...}` automatisch statt es als HTML/JS auszuführen.

### 27. Warum wird erst gefiltert, dann sortiert und im Kanban zuletzt gruppiert – und warum muss die Sortierung stabil sein?
Filtern zuerst, damit weniger Einträge sortiert werden müssen. Sortiert wird nach dem Aufbereiten (`bereiteZeileAuf`), weil Priorität und Modul-Kürzel erst in den Zeilen stehen. Gruppiert wird zuletzt: `gruppiereNachStatus` hängt die Zeilen der Reihe nach an die drei Spalten und **behält die Reihenfolge** – dadurch gilt die Sortierung automatisch in jeder Spalte. Hätte man zuerst gruppiert, müsste man drei Listen einzeln sortieren. Stabil heisst: Haben zwei Einträge denselben Sortierschlüssel, bleiben sie in der bisherigen Reihenfolge. Bei einem nicht stabilen Sortieren wäre die Reihenfolge zweier «Hoch»-Einträge am selben Tag nicht garantiert; sie könnte von einem Laden zum nächsten anders sein. `Array.sort` ist seit ES2019 stabil; `sortiereAbgaben` sortiert eine **Kopie** (`[...zeilen]`), die Eingabe bleibt unverändert, und die Priorität hat als zweites Kriterium die Frist.

Codestelle: [`+page.server.js`](../../src/routes/(app)/abgaben/+page.server.js) `load` (Z. 28–50); [`abgaben.js`](../../src/lib/abgaben.js) `sortiereAbgaben` (Z. 126–153), `gruppiereNachStatus` (Z. 221–); Tests «sortiereAbgaben» in [`abgaben.test.js`](../../src/lib/abgaben.test.js).

- [x] Von Matteo erklärt
  > Erst filtern, dann Zeilen aufbereiten & sortieren (`[...zeilen]` als Kopie), zum Schluss gruppieren – durch stabile Sortierung bleibt bei Gleichstand die Reihenfolge verlässlich.

### 28. Warum gibt `statusMeldung` nur Status und Modul an `filtereAbgaben` weiter?
`statusMeldung` fragt: «Wäre die Zeile mit dem neuen Status im Filter noch sichtbar?» Dazu baut es ein Mini-Objekt `{ status, moduleId }` und lässt `filtereAbgaben` darüber laufen. Seit 10b prüft `filtereAbgaben` auch Typ und Suche. Das Mini-Objekt hat aber weder Titel noch Typ: Bei aktiver Suche würde es «herausfallen», und es käme ein falscher Toast («… zu sehen unter Status «Alle»»), obwohl ein Statuswechsel an Suche und Typ nichts ändert. Darum bekommt der Filter dort nur `{ status, modulId }` (`filterNurStatus`). Allgemeiner Lehrsatz: Wer eine gemeinsam genutzte Funktion erweitert, muss ihre **Aufrufer** prüfen – hier hätte der Test «Suche und Typ lösen keinen falschen Toast aus» den Fehler sofort gezeigt.

Codestelle: [`abgaben.js`](../../src/lib/abgaben.js) `statusMeldung` (Z. 254–268); Tests «statusMeldung mit Suche und Typ (10b)» in [`abgaben.test.js`](../../src/lib/abgaben.test.js) (Z. 278–292).

- [x] Von Matteo erklärt
  > Beim Statuswechsel ändern sich Suche und Typ ja nicht – mit nur `{ status, modulId }` gibt es keinen falschen «ausgefiltert»-Toast. Gute Lehre auch für gemeinsame Helper-Funktionen.

## 10c – Dashboard: kommende und überfällige Abgaben (D45)

### 29. Warum braucht `naechsteAbgaben` jetzt den Parameter `jetzt`?
Früher sortierte die Funktion nur und schnitt die ersten n ab, dafür brauchte sie keine Uhrzeit. Jetzt muss sie überfällige Abgaben aussortieren, und ob eine Frist vorbei ist, hängt vom Zeitpunkt ab: dieselbe Abgabe ist um 08:00 noch kommend und um 14:00 überfällig. Die Funktion fragt dafür `deadlineZustand(abgabe, jetzt)` und behält nur «heute» und «offen». `jetzt` wird von aussen mitgegeben (statt `new Date()` im Inneren), damit die Tests feste Zeitpunkte benutzen können und die Seite für alle Berechnungen denselben Zeitpunkt verwendet. Weil `jetzt` vor `n` steht, wurde die Parameterreihenfolge geändert: `naechsteAbgaben(abgaben, jetzt, n = 5)`; der einzige Aufrufer ist `+page.server.js`.

Codestelle: [`dashboard.js`](../../src/lib/dashboard.js) `naechsteAbgaben` (Z. 61–67); [`abgaben.js`](../../src/lib/abgaben.js) `deadlineZustand` (Z. 39–44); Tests «naechsteAbgaben» in [`dashboard.test.js`](../../src/lib/dashboard.test.js).

- [ ] Von Matteo erklärt
  > _Antwort von Matteo_

### 30. Warum gilt eine Abgabe von heute 08:00 am Nachmittag als überfällig?
Eine Frist ist Datum **und** Uhrzeit. `istUeberfaellig` vergleicht den Text «2026-12-01 08:00» mit dem aktuellen Zürcher Datum samt Uhrzeit («2026-12-01 14:00»); weil Jahr, Monat, Tag, Stunde und Minute von links nach rechts immer feiner werden, genügt der Textvergleich. Eine Abgabe von heute 08:00 ist um 14:00 also schon vorbei, obwohl der Kalendertag derselbe ist. Darum steht sie nicht in «Nächste Abgaben», sondern im Block «Überfällig», und `relativerTag` schreibt «heute überfällig» (nicht nur «heute»), damit nicht allein die rote Farbe den Zustand zeigt. Eine Abgabe von heute 23:59 bleibt kommend («heute»).

Codestelle: [`datum.js`](../../src/lib/datum.js) `istUeberfaellig` (Z. 51–54); [`abgaben.js`](../../src/lib/abgaben.js) `deadlineZustand` (Z. 39–44); [`dashboard.js`](../../src/lib/dashboard.js) `relativerTag` (Z. 103–110); Test «heute schon vorbei nicht» in [`dashboard.test.js`](../../src/lib/dashboard.test.js).

- [ ] Von Matteo erklärt
  > _Antwort von Matteo_

### 31. Warum genügt der Link auf `/abgaben` ohne neuen Filter «Überfällig»?
Der Link «Alle N überfälligen ansehen» öffnet `/abgaben` mit den Standardwerten: Status-Filter «Offen + In Arbeit» (`waehleStatusFilter` ergibt ohne Parameter `aktiv`) und Sortierung nach Datum, früheste zuerst. Überfällige Abgaben sind offen oder in Arbeit und haben die ältesten Fristen, stehen also schon zuoberst. Ein eigener Filter wäre eine doppelte Wahrheit neben `deadlineZustand` und brächte ein weiteres Feld in Adresse und Formular (D39, D44). Der Preis: Die Liste zeigt dahinter auch die kommenden; der Block auf dem Dashboard führt also zur Liste und nicht zu einer reinen Überfällig-Ansicht.

Codestelle: [`abgaben.js`](../../src/lib/abgaben.js) `waehleStatusFilter` (Z. 54–56), `waehleSortierung` (Z. 79–81); Link in [`+page.svelte`](../../src/routes/(app)/+page.svelte) (Z. 112, Block «Überfällig»).

- [ ] Von Matteo erklärt
  > _Antwort von Matteo_

### 32. Warum prüft der Server die Uhrzeit bei Prüfungen, obwohl das Formular das Feld schon leert und als Pflichtfeld zeigt?
Das Formular ist nur eine Hilfe zum Bedienen: Es hat `novalidate`, `required` am Zeitfeld bremst also nichts. Ohne JavaScript greift `zeitNachTypwechsel` gar nicht, und eine Anfrage von aussen (curl, manipuliertes Formular) umgeht das Formular ganz. Darum steht die Regel in `pruefeAbgabe`: Eine leere Zeit wird nur bei Typ ≠ Prüfung zu 23:59, bei Prüfung entsteht `fehler.zeit` und `werte.zeit` bleibt leer. Alle Schreibwege (Neu, Bearbeiten, Seed-Skript) laufen über diese Funktion, deshalb kann keine Prüfung ohne Zeit als 23:59 in der Datenbank landen. Die Reihenfolge zählt: Erst wird der Typ bestimmt, dann entscheidet er, ob 23:59 eingesetzt wird; bei einem ungültigen Typ ergibt sich nur der Typ-Fehler.

Codestelle: [`validierung.js`](../../src/lib/validierung.js) `pruefeAbgabe` (Z. 114–123); [`AbgabeFormular.svelte`](../../src/lib/components/AbgabeFormular.svelte) `novalidate` (Z. 49); Tests «Prüfung ohne Uhrzeit» und «ungültiger Typ mit leerer Uhrzeit» in [`validierung.test.js`](../../src/lib/validierung.test.js).

- [ ] Von Matteo erklärt
  > _Antwort von Matteo_

### 33. Warum übernimmt `$state(werte.zeit ?? '')` nur den Startwert, und warum ist das hier trotzdem richtig?
`$state(werte.zeit)` liest `werte` einmal beim Aufbau der Komponente; ändert sich `werte` später, folgt die Variable nicht (Svelte warnt davor mit `state_referenced_locally`, die Warnung ist an den zwei Stellen bewusst unterdrückt). Das ist hier gewollt: Das Formular ist nach dem Aufbau der Besitzer von `typ` und `zeit`, weil der Typwechsel die Zeit verändert, und der User kann sie danach selbst überschreiben. Möglich ist es, weil das Formular kein `use:enhance` hat: Nach jedem Absenden lädt die Seite neu und die Komponente wird mit den Werten aus `form.werte` (bei Fehlern) neu aufgebaut, die Zeit bleibt also leer oder wie eingegeben. Mit `use:enhance` bliebe die Komponente stehen und müsste die Werte nach einem Fehler selbst aus `werte` nachführen.

Codestelle: [`AbgabeFormular.svelte`](../../src/lib/components/AbgabeFormular.svelte) `typ`, `zeit` und `typGeaendert` (Z. 30–37); Weitergabe von `onchange`/`oninput` über `...rest` in [`AuswahlFeld.svelte`](../../src/lib/components/AuswahlFeld.svelte) und [`Feld.svelte`](../../src/lib/components/Feld.svelte).

- [ ] Von Matteo erklärt
  > _Antwort von Matteo_

### 34. Warum gibt es für Prüfungen kein «ganztägig» ohne Uhrzeit, und was passiert mit einer selbst eingetippten 23:59?
Eine Frist ist im ganzen Code Datum **und** Uhrzeit als festes Textformat: Sortierung in der Datenbank (`datum`, `zeit`), `istUeberfaellig` und die Anzeige (`23:59` wird in Liste und Kanban weggelassen) setzen eine Zeit voraus. Eine Abgabe ohne Zeit würde jede dieser Stellen um einen Sonderfall erweitern, auch das Dashboard aus D45. Bei Prüfungen ist es unnötig, weil die Uhrzeit bekannt ist. `zeitNachTypwechsel` unterscheidet nur «Standardzeit 23:59» und «leer» von allem anderen. Darum bleibt eine eingetippte 14:15 beim Typwechsel stehen, aber eine eingetippte 23:59 gilt als Standard und wird beim Wechsel zu «Prüfung» geleert (und auch bei einer gespeicherten Prüfung mit 23:59, wenn man den Typ hin und zurück stellt). Das ist eine bewusste Vereinfachung (D46, Grenze 2).

Codestelle: [`abgaben.js`](../../src/lib/abgaben.js) `zeitNachTypwechsel` (Z. 316–323); [`datum.js`](../../src/lib/datum.js) `istUeberfaellig`; Tests «zeitNachTypwechsel» in [`abgaben.test.js`](../../src/lib/abgaben.test.js).

- [ ] Von Matteo erklärt
  > _Antwort von Matteo_
