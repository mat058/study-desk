import { error, fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeSession } from '#lib/validierung.js';
import { modulOptionen } from '#lib/abgaben.js';
import { waehlbareModule, SESSION_NICHT_GEFUNDEN } from '#lib/lernzeit.js';
import { aktuellesSemester } from '#lib/semester.js';
import { heuteZuerich } from '#lib/datum.js';

// Lernsession bearbeiten und löschen (US-34)

// Die Session gibt es nicht mehr: roter Toast, zurück zur Übersicht. redirect() wirft eine Ausnahme.
function nichtGefunden(cookies) {
	setzeFlash(cookies, 'fehler', SESSION_NICHT_GEFUNDEN);
	redirect(303, '/lernzeit');
}

// Lädt Session und wählbare Module; das gespeicherte Modul bleibt wählbar
async function lade(userId, id, heute) {
	const [session, module] = await Promise.all([db.getLernzeit(userId, id), db.getModules(userId)]);
	if (!session) return { session: null };
	const wahl = waehlbareModule(module, aktuellesSemester(heute), session.moduleId);
	return { session, module: wahl };
}

export async function load({ locals, params }) {
	const heute = heuteZuerich();
	const { session, module } = await lade(locals.user.id, params.id, heute);
	// Fremde oder ungültige ID → 404 (US-03)
	if (!session) error(404, 'Session nicht gefunden');

	const { moduleId, datum, minuten, notiz } = session;
	return {
		heute,
		modulOptionen: modulOptionen(module),
		werte: {
			moduleId,
			datum,
			stunden: String(Math.floor(minuten / 60)),
			minuten: String(minuten % 60),
			notiz
		}
	};
}

export const actions = {
	speichern: async ({ request, cookies, locals, params }) => {
		const userId = locals.user.id;
		const heute = heuteZuerich();
		const daten = Object.fromEntries(await request.formData());
		const { session, module } = await lade(userId, params.id, heute);
		if (!session) nichtGefunden(cookies);

		const { ok, fehler, werte } = pruefeSession(daten, {
			modulIds: module.map((modul) => modul._id),
			heute
		});
		if (!ok) return fail(400, { fehler, werte });

		const geaendert = await db.updateLernzeit(userId, params.id, {
			...werte,
			minuten: werte.dauer
		});
		if (!geaendert) nichtGefunden(cookies);

		setzeFlash(cookies, 'erfolg', 'Session gespeichert.');
		redirect(303, '/lernzeit');
	},

	loeschen: async ({ cookies, locals, params }) => {
		if (!(await db.deleteLernzeit(locals.user.id, params.id))) nichtGefunden(cookies);
		setzeFlash(cookies, 'erfolg', 'Session gelöscht.');
		redirect(303, '/lernzeit');
	}
};
