# 03 – Registrieren, Anmelden, Abmelden (AP 3)

**Datum:** 2026-11-29 · **Phase:** Prototype · **Issue:** #16, #17, #18

## Ziel
Eigenes Konto mit E-Mail und Passwort; alle Seiten der App nur angemeldet erreichbar; Daten gehören genau einem User.

## Kontext (relevante Dateien)
Requirements US-01–03 (Akzeptanzkriterien), Plan Abschnitte 3, 4, 6, 8, Mockup M01, M02, M19, Entscheid D25

## Auftrag
Branch: `feat/login`. Plan-Modus, dann umsetzen:

```
Arbeitspaket 3 aus dem Implementierungsplan (US-01 bis US-03, Entscheid D25).

1. src/lib/server/auth.js: Passwort hashen und prüfen mit scrypt aus node:crypto (Salt pro Passwort,
   timingSafeEqual), zufällige Session-ID. Kein DB-Zugriff in dieser Datei.
2. db.js: Funktionen für users und sessions.
3. src/hooks.server.js: Session-Cookie lesen, User laden, event.locals.user setzen.
4. (app)/+layout.server.js: ohne User Weiterleitung zu /login. (auth)-Seiten: mit User Weiterleitung zu /.
5. /registrieren und /login mit Form Actions, Validierung nach den Akzeptanzkriterien,
   Fehler beim Feld, Eingaben bleiben erhalten. Meldung bei falschem Login: «E-Mail oder Passwort ist falsch.»
6. src/routes/abmelden/+server.js mit POST: Session löschen, Cookie löschen, Weiterleitung zu /login.
   hooks.server.js prüft expiresAt selbst (TTL-Index löscht nur verzögert); cookies.set immer mit path: '/'.
7. Cookie: httpOnly, secure, sameSite lax, 30 Tage wenn «Angemeldet bleiben», sonst Session-Cookie.
8. Gestaltung nach Mockup M01/M02 (Karte zentriert vor dem Herbstwald-Foto aus docs/03-decide/mockup/assets/).

Erkläre mir danach in einfachen Worten, wie eine Anmeldung abläuft (Schritt für Schritt), damit ich es erklären kann.
Führe vor dem Merge /security-check aus.
```

## Modell und Werkzeuge
- **Plan:** Opus (Plan-Modus, `opusplan`) · **Umsetzung:** Sonnet · **Review:** Subagent `pr-reviewer` (Opus)
- **Abweichungen** (z. B. `/model opus` für einen Bug) mit Grund hier notieren: `/security-check` lief mit Opus 5.5, aber ohne Plan-Modus (nur berichtet, nichts geändert); die Korrekturen danach (scrypt, Header) und die Doku ebenfalls mit Opus 5.5, weil Matteo nach dem Check auf Opus blieb (Security-Arbeit, D29).
- **Commands/Skills:** `/security-check`, Subagent `pr-reviewer`, Browser-Pane der Desktop-App, `gh` (Issue #55, Kommentar #16, PR)

## Akzeptanzkriterien
- [x] Alle AK von US-01, US-02, US-03 erfüllt – fremde ID → 404 erst mit AP 5/6 im Browser prüfbar (in `db.test.js` abgedeckt); Leer-Zustand M19 aus #16 vollständig in AP 7
- [x] `/security-check` ohne offene kritische Punkte; Ausgabe als Screenshot → `docs/extensions/2026-11-29_security-check.png`
- [ ] Ich kann den Ablauf der Anmeldung selbst erklären
- [x] Screenshots Login, Fehlermeldung, Registrieren → `docs/04-prototype/screenshots/2026-12-01_ap3_*` (01.12., fünf Screens, eingebunden in README 3.4.1)

## Nach der Umsetzung
1. `@agent-pr-reviewer prüfe dieses Arbeitspaket` → Befunde beheben lassen
2. Selbst im Browser testen, die drei Verständnisfragen des Reviewers beantworten
3. `/doku-check`, dann `/session-end`
4. Committen, Pull Request, Merge, Netlify prüfen

## Ergebnis & eigene Anpassungen
- **Umgesetzt (29.11., Branch `feat/login`):** `auth.js`, `session.js`, `hooks.server.js`, Users und Sessions in `db.js`, Validierung, `/login`, `/registrieren`, `/abmelden`, 404 mit Sidebar, Begrüssung auf dem Dashboard; 133 Tests.
- **Eigene Entscheide:** Session-ID nur als Hash in der DB; scrypt nach OWASP-Minimum (N = 2^17, r = 8, p = 1) statt des schwächeren Vorschlags, Parameter im Hash; Rate-Limit als eigenes Issue (#55); Leer-Zustand M19 erst in AP 7, darum `refs #16` statt `closes`. Alles in D34.
- **Review `pr-reviewer`:** «bereit nach Klärung». Übernommen: Tests für `session.js`, Attrappen-Hash in `auth.js` mit Test, Projektion statt Destructuring, Formulare ohne `use:enhance`, Kommentare im Hook. Verständnisfragen: (1) Warum genügt SHA-256 für die Session-ID, während das Passwort scrypt braucht? (2) Warum rechnet der Login bei unbekannter E-Mail gegen einen Attrappen-Hash? (3) Warum steht die Login-Pflicht im Hook und nicht nur im Layout?
- **`/security-check`:** kein 🔴. Behoben: scrypt-Kosten, Security-Header, `.gitignore`-Ausnahme. Offen: Rate-Limit (#55).
- **Zweiter Lauf `pr-reviewer` (01.12., Opus, Originalbericht `docs/extensions/2026-12-01_pr-reviewer-ap3.md`):** «Erst nachbessern» – am Code nichts Blockierendes, die Muss-Punkte betrafen Doku und Nachweis: Dashboard- und 404-Screenshot unten abgeschnitten (neu aufbereitet, User-Block sichtbar), Entscheid zum Foto nicht dokumentiert (jetzt D35 + Issue #57), Doku noch nicht im PR (Commit vom 01.12.). Sollte-Punkte: Kommentar `hashAlsText`, einfaches `if` statt `??` im Login, Kommentar `+error.svelte`, E-Mail-Obergrenze in `pruefeLogin` (an Claude Code, Sonnet), Duplikat #51 geschlossen, Doku-Kleinigkeiten (README 3.4.1, Rezept, KI-Log, SCREENSHOTS.md) erledigt. Der Reviewer hat die Security-Korrekturen vom 29.11. im Code bestätigt (`auth.js:16-18, 41-43`, `hooks.server.js:38-42`), darum keine separate Nachprüfung mehr. Die drei neuen Verständnisfragen beantwortet Matteo im Chat.
- **Code-Befunde umgesetzt (01.12., Claude Code, Sonnet 5.5, Commit `a6d97ea`):** Kommentare `auth.js` und `+error.svelte`, `if`-Ausdruck statt `??` im Login, E-Mail-Obergrenze (`EMAIL_MAX` = 254) in `pruefeLogin` mit Test; 134 Tests grün, Prettier sauber. Platzhalter-Issue für das Foto ist #57.
- **Stand vor dem Merge (01.12.):** Foto bleibt Platzhalter (D35); Test-User in Atlas löscht Matteo; Code-Befunde umsetzen, committen, PR auf Ready, Checks grün, «merge #56».
- **Verständnisfragen beantwortet (16.12., Rezept 09b):** Antworten mit Codestelle in [docs/04-prototype/verstaendnisfragen.md](../04-prototype/verstaendnisfragen.md) (Abschnitt AP 3, Fragen 1–3).
