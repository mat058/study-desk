import { liesFlash } from '#lib/server/flash.js';

// Liest die Flash-Meldung (Cookie «flash») und löscht sie dabei, damit sie nur einmal erscheint.
//
// Im Root-Layout statt in (app): So zeigt auch /login nach dem Abmelden «Du bist abgemeldet.» (D36).
//
// Läuft nach einer Weiterleitung aus einer Action immer neu: Unsere Formulare laufen ohne use:enhance,
// der Browser lädt die Zielseite nach dem 303 komplett neu, dabei laufen alle load-Funktionen.
// (Mit use:enhance macht SvelteKit nach einem redirect ein goto mit invalidateAll, auch dann läuft dieser load.)
export function load({ cookies }) {
	return { flash: liesFlash(cookies) };
}
