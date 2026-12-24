import { error, fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeNotenModul } from '#lib/validierung.js';
import { istNameFrei } from '#lib/noten.js';
import { aktuellesSemester, vergangeneSemester } from '#lib/semester.js';
import { heuteZuerich } from '#lib/datum.js';

const SEMESTER_AUSWAHL = 12;

// Ein nachgetragenes Modul bearbeiten oder löschen (US-31). Normale Module haben hier nichts zu
// suchen: Fremde, ungültige und normale IDs ergeben 404.
export async function load({ locals, params }) {
	const modul = await db.getNotenModul(locals.user.id, params.id);
	if (!modul) error(404, 'Modul nicht gefunden');
	const { _id, name, ects, note, semester } = modul;
	return {
		modul: { _id, name, ects, note, semester },
		semesterOptionen: vergangeneSemester(
			aktuellesSemester(heuteZuerich()),
			SEMESTER_AUSWAHL,
			semester
		)
	};
}

export const actions = {
	speichern: async ({ request, cookies, locals, params }) => {
		const userId = locals.user.id;
		if (!(await db.getNotenModul(userId, params.id))) error(404, 'Modul nicht gefunden');

		const { ok, fehler, werte } = pruefeNotenModul(Object.fromEntries(await request.formData()));
		const bestehende = await db.getAlleModule(userId);
		if (!fehler.name && !istNameFrei(bestehende, werte.name, werte.semester, params.id)) {
			fehler.name = `«${werte.name}» gibt es im ${werte.semester} schon.`;
		}
		if (!ok || fehler.name) return fail(400, { fehler, werte });

		await db.updateNotenModul(userId, params.id, werte);
		setzeFlash(cookies, 'erfolg', `Modul «${werte.name}» gespeichert.`);
		redirect(303, `/noten?semester=${werte.semester}`);
	},

	loeschen: async ({ cookies, locals, params }) => {
		const userId = locals.user.id;
		const modul = await db.getNotenModul(userId, params.id);
		if (!modul || !(await db.deleteNotenModul(userId, params.id))) {
			error(404, 'Modul nicht gefunden');
		}
		setzeFlash(cookies, 'erfolg', `Modul «${modul.name}» gelöscht.`);
		redirect(303, '/noten');
	}
};
