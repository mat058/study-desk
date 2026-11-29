import { redirect } from '@sveltejs/kit';
import { ladeUser } from '#lib/server/session.js';

// Läuft bei JEDER Anfrage, bevor eine Seite oder Action gebaut wird.
// 1. Wer ist angemeldet? Das Ergebnis steht danach in event.locals.user.
// 2. Seiten der Gruppe (app) gibt es nur für angemeldete User.
//
// Der Schutz steht hier und nicht nur im Layout: Ein Layout-`load` läuft nicht vor
// Form Actions. Nur im Layout zu prüfen würde die Actions (Module, Abgaben) ungeschützt lassen.
export async function handle({ event, resolve }) {
	event.locals.user = await ladeUser(event.cookies);

	if (event.route.id?.startsWith('/(app)')) {
		if (!event.locals.user) redirect(303, '/login');

		// Geschützte Seiten nicht zwischenspeichern: Nach dem Abmelden zeigt die Zurück-Taste
		// sonst noch die alte Seite mit den Daten.
		event.setHeaders({ 'cache-control': 'private, no-store' });
	}

	return resolve(event);
}
