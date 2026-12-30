import { redirect } from '@sveltejs/kit';
import { ladeUser } from '#lib/server/session.js';

// Läuft bei JEDER Anfrage, bevor eine Seite oder Action gebaut wird.
// 1. Wer ist angemeldet? Das Ergebnis steht danach in event.locals.user.
// 2. Seiten der Gruppe (app) gibt es nur für angemeldete User.
//    Regel: Alles ausserhalb von (app) ist öffentlich, auch ein späteres +server.js (z. B. /api/...).
//    Wer einen geschützten Endpunkt baut, legt ihn in (app) oder prüft locals.user selbst.
//
// Bekannte Grenze: ladeUser läuft bei jeder Anfrage mit Cookie. Ist die Datenbank nicht erreichbar,
// zeigt darum auch /login einen Fehler 500.
//
// Der Schutz steht hier und nicht nur im Layout: Ein Layout-`load` läuft nicht vor
// Form Actions. Nur im Layout zu prüfen würde die Actions (Module, Abgaben) ungeschützt lassen.
export async function handle({ event, resolve }) {
	event.locals.user = await ladeUser(event.cookies);

	if (event.route.id?.startsWith('/(app)')) {
		if (!event.locals.user) redirect(303, zielOhneAnmeldung(event));

		// Geschützte Seiten nicht zwischenspeichern: Nach dem Abmelden zeigt die Zurück-Taste
		// sonst noch die alte Seite mit den Daten. (Ein späteres setHeaders({'cache-control'}) in
		// einem load würde einen Fehler werfen, weil der Header hier schon gesetzt ist.)
		event.setHeaders({ 'cache-control': 'private, no-store' });
	}

	const response = await resolve(event);
	setzeSicherheitsHeader(response.headers);
	return response;
}

// Wer unangemeldet die Startadresse öffnet, sieht zuerst, was StudyDesk ist (Landingpage).
// Alle anderen Adressen und abgeschickte Formulare führen direkt zum Login.
function zielOhneAnmeldung({ url, request }) {
	return url.pathname === '/' && request.method !== 'POST' ? '/willkommen' : '/login';
}

// Header für jede Antwort (Ergebnis /security-check, D34):
//  - X-Frame-Options DENY: Keine fremde Seite darf StudyDesk in einen Frame laden.
//    Schützt vor Clickjacking (unsichtbarer Login über einer fremden Seite, der Klicks abfängt).
//  - X-Content-Type-Options nosniff: Der Browser rät den Dateityp nicht selbst
//    (sonst könnte er z. B. Text als Skript ausführen).
//  - Referrer-Policy: Fremde Seiten sehen bei einem Link-Klick nur die Domain, nicht den ganzen Pfad.
function setzeSicherheitsHeader(headers) {
	headers.set('X-Frame-Options', 'DENY');
	headers.set('X-Content-Type-Options', 'nosniff');
	headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
}
