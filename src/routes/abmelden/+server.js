import { redirect } from '@sveltejs/kit';
import { beendeSession } from '#lib/server/session.js';
import { setzeFlash } from '#lib/server/flash.js';

// Nur POST (Formular-Button in der Sidebar): Ein GET-Link könnte schon beim Vorladen abmelden.
// SvelteKit prüft bei POST ausserdem den Origin, ein fremdes Formular kann so nicht abmelden.
export async function POST({ cookies }) {
	await beendeSession(cookies);
	setzeFlash(cookies, 'erfolg', 'Du bist abgemeldet.');
	redirect(303, '/login');
}
