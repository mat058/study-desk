import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeModul } from '#lib/validierung.js';
import { aktuellesSemester, semesterOptionen } from '#lib/semester.js';
import { heuteZuerich } from '#lib/datum.js';
import { istKuerzelFrei, speichernMeldung } from '#lib/module.js';

// Formular «Neues Modul» (Mockup M09, US-04)
export function load() {
	const aktuell = aktuellesSemester(heuteZuerich());
	return {
		semesterOptionen: semesterOptionen(aktuell),
		// Vorgabe: das laufende Semester
		werte: { semester: aktuell }
	};
}

export const actions = {
	default: async ({ request, cookies, locals }) => {
		const daten = Object.fromEntries(await request.formData());

		// Die Prüfung im Browser (Pflichtfelder, Zahl) ersetzt diese hier nicht: Ein Formular lässt sich umgehen
		const { ok, fehler, werte } = pruefeModul(daten);
		if (!ok) return fail(400, { fehler, werte });

		// Das Kürzel muss pro Semester eindeutig sein. Die Prüfung steht hier und nicht als DB-Index;
		// zwei gleichzeitige Absendungen könnten sie theoretisch umgehen (bekannte Grenze, D37).
		const bestehende = await db.getModules(locals.user.id);
		if (!istKuerzelFrei(bestehende, werte.kuerzel, werte.semester)) {
			return fail(400, {
				fehler: { kuerzel: `Kürzel ${werte.kuerzel} existiert in ${werte.semester} bereits.` },
				werte
			});
		}

		const modul = await db.createModule(locals.user.id, werte);
		setzeFlash(cookies, 'erfolg', speichernMeldung(modul.kuerzel));
		// In das Semester des Moduls weiterleiten, damit es sofort in der Liste steht
		redirect(303, `/module?semester=${modul.semester}`);
	}
};
