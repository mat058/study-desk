# 04 – Toast für Erfolg und Fehler mit Flash-Cookie (AP 4)

**Datum:** 2026-12-01 · **Phase:** Prototype · **Issue:** #48 (Entscheid D30)

## Ziel
Nach jeder Form Action sieht der User eine kurze, eindeutige Rückmeldung (grün = Erfolg, rot = Fehler), auch nach einer Weiterleitung (Post/Redirect/Get) und ohne JavaScript. Eine Komponente für alle späteren Formulare (Module, Abgaben).

## Kontext (relevante Dateien)
Plan Abschnitte 3 (Feedback), 4 (`flash.js`, `Toast.svelte`), 7 (AP 4); D30 (Flash-Cookie); Mockup-Prüfung Befund 1b (M02: «Konto erstellt – du bist angemeldet») und Befund 6 (M06: keine Rückmeldung nach «Speichern»); bestehende `Meldung.svelte` (Farben, `role`), `app.d.ts` (`flash` ist dort schon vorbereitet), `src/routes/+layout.svelte`, `(auth)/registrieren/+page.server.js`, `(auth)/login/+page.server.js`, `abmelden/+server.js`, `Icon.svelte`.

## Vorentscheide (Chat, 01.12.)
- **Toast im Root-Layout** (`src/routes/+layout.svelte` + neues `+layout.server.js`), nicht nur in `(app)`: So zeigt auch `/login` nach dem Abmelden «Du bist abgemeldet.» Abweichung vom Plan Abschnitt 4 → in der Doku als Entscheid festhalten.
- **Erfolg verschwindet nach 5 Sekunden** von selbst, **Fehler bleibt stehen**, bis man ihn schliesst (Fehler darf man nicht verpassen). Beide haben einen Schliessen-Button «×» (`aria-label="Meldung schliessen"`).
- Meldungen in diesem AP: Registrieren → «Konto erstellt – du bist angemeldet.» (Erfolg, Mockup M02); Login → «Willkommen zurück, <Vorname>.» (Erfolg); Abmelden → «Du bist abgemeldet.» (Erfolg). Feldfehler bleiben wie bisher beim Feld (`Feld.svelte`/`Meldung.svelte`); der rote Toast ist für Fehler ohne Feld (z. B. «Speichern fehlgeschlagen», kommt mit AP 5/6).
- Nicht nur über Farbe: Icon (Lucide `circle-check` / `circle-alert`) + Text + `role="status"` (Erfolg) bzw. `role="alert"` (Fehler).

## Auftrag
Branch: `feat/toast`. Plan-Modus (Opus), nach Freigabe Umsetzung mit Sonnet:

```
Arbeitspaket 4 aus dem Implementierungsplan (#48, D30): Toast mit Flash-Cookie. Vorentscheide stehen in docs/prompts/04_toast.md.

1. src/lib/server/flash.js (kein DB-Zugriff): setzeFlash(cookies, art, text) schreibt ein Cookie «flash»
   (JSON {art, text}, encodeURIComponent, httpOnly, sameSite lax, path '/', maxAge 60 Sekunden);
   liesFlash(cookies) liest es, löscht es sofort und gibt {art, text} oder null zurück.
   Reine Hilfsfunktionen (serialisieren/parsen, nur art 'erfolg'|'fehler', Text max. 200 Zeichen,
   kaputtes JSON → null) separat und mit Vitest testen; setzen/lesen mit Fake-Cookies testen wie in session.test.js.
2. src/routes/+layout.server.js: load liest das Flash-Cookie und gibt { flash } zurück.
   Prüfe, dass der Root-Layout-load nach einem Redirect aus einer Action wirklich erneut läuft
   (unsere Formulare laufen ohne use:enhance, also als ganze Seitenladung) – sonst depends()/invalidateAll erklären.
3. src/lib/components/Toast.svelte: props { flash }. Fest positioniert oben rechts (auf dem Handy oben, volle Breite),
   z-index über der Sidebar, Farben aus den Tokens (--farbe-erfolg(-bg), --farbe-fehler(-bg)), Icon + Text + Schliessen-Button.
   Erfolg: role="status", verschwindet nach 5 s (Timer im $effect, bei neuem flash neu starten).
   Fehler: role="alert", bleibt bis zum Klick. Animation nur ohne prefers-reduced-motion. Kein Fokus-Raub.
   Darstellung mit $state/$derived; der Toast darf nach dem Schliessen beim nächsten flash wieder erscheinen.
4. Icon.svelte: circle-check und circle-alert aus Lucide ergänzen; Lizenzhinweis bleibt, docs/sources.md ergänzen.
5. Einbauen: Root-Layout rendert <Toast flash={data.flash} />. Registrieren-Action setzt vor redirect
   «Konto erstellt – du bist angemeldet.», Login «Willkommen zurück, <Vorname>.» (Vorname aus name.js wie im Dashboard),
   /abmelden «Du bist abgemeldet.» Alle als Erfolg.
6. app.d.ts: flash im LayoutData statt PageData, falls nötig.
7. Prüfen im Browser (Desktop und Handy-Breite): Registrieren, Login, Abmelden, Schliessen-Button, Tab-Reihenfolge.

Erkläre mir danach in einfachen Worten, warum die Meldung über ein Cookie läuft und nicht als Rückgabe der Action,
und was beim Lesen im load mit dem Cookie passiert.
```

## Modell und Werkzeuge
- **Plan:** Opus (Plan-Modus) · **Umsetzung:** Sonnet (Modell **und** Modus in der Desktop-App umstellen) · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen** mit Grund hier notieren: Beim Cookie-Wert kein eigenes `encodeURIComponent` (Auftrag Punkt 1): SvelteKit 3.2 kodiert den Wert in `cookies.set` selbst und dekodiert in `cookies.get`, ein zweites Kodieren wäre doppelt. Der Toast steht im Root-Layout **nach** `{@render children()}` statt davor, damit der Skip-Link der erste Tab-Stopp bleibt (im Browser-Test gefunden). Auf dem Handy sitzt der Toast unter der Kopfzeile (neues Token `--kopfzeile-hoehe`), nicht ganz oben, sonst verdeckt er den Menü-Button. `app.d.ts`: Layout-Daten landen in SvelteKit immer in `PageData` (kein `LayoutData`), darum bleibt `flash` dort, nur nicht mehr optional. Screenshots als JPG statt PNG (wie AP 3).
- **Commands/Skills:** Plan-Modus (Opus 5.5), Browser-Pane der Desktop-App, `curl` für die Prüfung ohne JavaScript; Subagent `pr-reviewer` (lief am 01.12.); `/doku-check` und `/session-end` folgen (siehe unten «Nach der Umsetzung»)

## Akzeptanzkriterien (aus #48, präzisiert)
- [ ] Wiederverwendbare Komponente `src/lib/components/Toast.svelte`, Flash-Logik in `src/lib/server/flash.js` mit Tests
- [ ] Varianten Erfolg (grün) und Fehler (rot), erkennbar über Icon, Text und `role`, nicht nur über die Farbe
- [ ] Wird nach jeder Form Action angezeigt – in AP 4: Registrieren, Login, Abmelden; Module/Abgaben hängen sich in AP 5/6 nur noch an `setzeFlash` an
- [ ] Erfolg verschwindet nach 5 s automatisch, beide Varianten per Klick auf «×»; funktioniert nach Weiterleitung und ohne JavaScript (Meldung sichtbar, nur Auto-Schliessen braucht JS)
- [ ] Handy-Breite: Toast überdeckt weder Menü-Button noch Inhalt dauerhaft
- [ ] Screenshots: Toast «Konto erstellt …» auf dem Dashboard, «Du bist abgemeldet.» auf `/login`, Handy-Breite → `docs/04-prototype/screenshots/2026-12-0X_ap4_*`; Fehler-Variante erst mit AP 5 (Speichern-Fehler) belegen
- [ ] Ich kann erklären, warum ein Flash-Cookie nötig ist (Post/Redirect/Get) und wie lesen + löschen im `load` ablaufen
- [ ] Doku: README 3.4.1 (Feedback-Konzept) und 3.4.2 (`flash.js`, `Toast.svelte`), Entscheid «Toast im Root-Layout, Erfolg 5 s / Fehler bleibt» in `docs/decisions.md`, `docs/sources.md` (Icons), KI-Log, Plan §7, `docs/ki-einsatz.md`: Hook-False-Positive vom 01.12. (`.env`-Schutz blockte einen README-Edit, weil der Text «.env» enthielt – bewusst in Kauf genommen)

## Nach der Umsetzung
1. `@agent-pr-reviewer prüfe dieses Arbeitspaket` → Befunde beheben lassen
2. Selbst im Browser testen (Desktop + Handy-Breite), die Verständnisfrage beantworten
3. `/doku-check`, dann `/session-end`
4. Commits auf `feat/toast`, Pull Request (Claude Code), Checks grün, «merge #Nr» (Matteo)

## Ergebnis & eigene Anpassungen
- **Umgesetzt (01.12., Branch `feat/toast`):** `flash.js` + 11 Tests, `+layout.server.js`, `Toast.svelte`, Icons, Einbau bei Registrieren/Login/Abmelden, Doku (D36). 145 Tests grün, Prettier sauber.
- **Im Browser geprüft:** grüner Toast nach Registrieren, Login und Abmelden; Auto-Ausblenden nach 5 s; «×» schliesst; nach «Neu laden» keine zweite Anzeige; roter Toast bleibt stehen (Cookie von Hand gesetzt, `role="alert"`); 375 px ohne Überlappen mit dem Menü-Button; Tab-Reihenfolge Skip-Link zuerst; per curl: Toast im HTML ohne JavaScript, Antwort mit `Set-Cookie: flash=; Max-Age=0`.
- **Review `pr-reviewer` (01.12., Opus):** «erst nachbessern». Muss: Quellennachweis der Icons in `docs/sources.md` verwies auf Dateien, die nicht im Repo liegen – Text korrigiert (Quelle `lucide-static` v1.84.0 mit URL), Pfad erneut gegen das Paket geprüft (stimmt). Sollte, umgesetzt: Kommentar zu Screenreadern ehrlicher (Live-Region beim Laden wird nicht sicher angesagt), Test für genau 200 Zeichen, Kommentar zu `secure`; Toast vereinfacht auf `$state` plus `{#key data.flash}` im Root-Layout (statt `$state.raw` und Objektvergleich, leichter erklärbar). 146 Tests, Build grün. Verständnisfragen des Reviewers an Matteo: (1) Warum reicht `return` aus der Action nicht, wenn danach `redirect` folgt? (2) Warum löscht `liesFlash` das Cookie vor der Prüfung, und warum braucht `delete` dieselben Optionen wie `set`? (3) Warum erscheint der Toast bei einer neuen Meldung wieder, bei normaler Navigation nicht?
- **Offen für Matteo:** Test-User `ap4-test@example.com` in Atlas löschen (der Hook zum Schutz der Umgebungsdatei lässt dem Agent den Aufruf des Skripts nicht zu; der User wurde für den Nachtest neu angelegt): `node --env-file=.env scripts/loesche-test-user.js ap4-test@example.com`. Der echte rote Toast wird mit AP 5 belegt; dabei prüfen, ob er auf dem Desktop Buttons im Seitenkopf (z. B. «+ Modul») verdeckt.
- **Verständnisfrage (Matteo beantwortet):** Warum läuft die Meldung über ein Cookie und nicht als Rückgabe der Action? Was passiert beim Lesen im `load` mit dem Cookie? (Antwort in README 3.4.2, «Warum ein Cookie?»)
- **Verständnisfragen beantwortet (16.12., Rezept 09b):** Antworten mit Codestelle in [docs/04-prototype/verstaendnisfragen.md](../04-prototype/verstaendnisfragen.md) (Abschnitt AP 4, Fragen 4–6).
