// Typen für den Editor (reine Hilfe, kein Laufzeit-Code).
// Sie beschreiben, was in event.locals und in den Seitendaten steckt.

declare global {
	namespace App {
		interface Locals {
			// Angemeldeter User; null, wenn niemand angemeldet ist (gesetzt in hooks.server.js)
			user: { id: string; email: string; name: string } | null;
		}

		interface PageData {
			// Kurze Meldung nach einer Aktion, wird im Toast angezeigt (D30, kommt mit AP 4)
			flash?: { art: 'erfolg' | 'fehler'; text: string } | null;
		}
	}
}

export {};
