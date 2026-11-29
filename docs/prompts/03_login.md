# 03 – Registrieren, Anmelden, Abmelden (AP 3)

**Datum:** 2026-11-29 · **Phase:** Prototype · **Issue:** Issues zu US-01, US-02, US-03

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
6. /abmelden als POST-Action.
7. Cookie: httpOnly, secure, sameSite lax, 30 Tage wenn «Angemeldet bleiben», sonst Session-Cookie.
8. Gestaltung nach Mockup M01/M02 (Karte zentriert vor dem Herbstwald-Foto aus docs/03-decide/mockup/assets/).

Erkläre mir danach in einfachen Worten, wie eine Anmeldung abläuft (Schritt für Schritt), damit ich es erklären kann.
Führe vor dem Merge /security-check aus.
```

## Akzeptanzkriterien
- [ ] Alle AK von US-01, US-02, US-03 erfüllt (inkl. fremde ID → 404)
- [ ] `/security-check` ohne offene kritische Punkte; Ausgabe als Screenshot → `docs/extensions/`
- [ ] Ich kann den Ablauf der Anmeldung selbst erklären
- [ ] Screenshots Login, Fehlermeldung, Registrieren → `docs/04-prototype/screenshots/`

## Ergebnis & eigene Anpassungen
_nach der Ausführung ausfüllen_
