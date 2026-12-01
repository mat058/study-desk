// Typen für den Editor (reine Hilfe, kein Laufzeit-Code).
// Sie beschreiben, was in event.locals und in den Seitendaten steckt.

declare global {
	namespace App {
		interface Locals {
			// Angemeldeter User; null, wenn niemand angemeldet ist (gesetzt in hooks.server.js)
			user: { id: string; email: string; name: string } | null;
		}

		interface PageData {
			// Kurze Meldung nach einer Aktion, wird im Toast angezeigt (D30).
			// Kommt aus src/routes/+layout.server.js; Layout-Daten landen in SvelteKit immer in PageData
			// (es gibt kein eigenes LayoutData). null, wenn es keine Meldung gibt.
			flash: { art: 'erfolg' | 'fehler'; text: string } | null;
		}
	}
}

export {};
