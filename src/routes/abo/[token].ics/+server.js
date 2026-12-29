import db from '#lib/server/db.js';
import { baueIcs } from '#lib/ics.js';

// Kalender-Abo (US-27, D60): /abo/<token>.ics. Die Route liegt bewusst ausserhalb von (app), weil
// sich Kalender-Programme nicht anmelden können: Der geheime Link ist der Schlüssel, er erlaubt nur
// Lesen. Den Token nie loggen.

// noindex: Wird ein Link doch einmal veröffentlicht, soll ihn keine Suchmaschine aufnehmen
const KOPFZEILEN = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' };

export async function GET({ params }) {
	const userId = await db.getUserIdByIcsToken(params.token);
	// Jeder ungültige Token bekommt dieselbe Antwort, so verrät sie nicht, ob es ihn je gab
	if (!userId) return new Response('Nicht gefunden', { status: 404, headers: KOPFZEILEN });

	const [abgaben, module] = await Promise.all([db.getDeadlines(userId), db.getModules(userId)]);
	return new Response(baueIcs(abgaben, module), {
		headers: {
			...KOPFZEILEN,
			'content-type': 'text/calendar; charset=utf-8',
			// Fester Name, damit der Token nicht im Dateinamen eines Downloads steht
			'content-disposition': 'inline; filename="studydesk.ics"'
		}
	});
}
