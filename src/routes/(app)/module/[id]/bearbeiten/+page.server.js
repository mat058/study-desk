import { error, fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeModul } from '#lib/validierung.js';
import { aktuellesSemester, semesterOptionen } from '#lib/semester.js';
import { heuteZuerich } from '#lib/datum.js';
import {
	istKuerzelFrei,
	speichernMeldung,
	loeschMeldung,
	MODUL_NICHT_GEFUNDEN
} from '#lib/module.js';

// Modul bearbeiten und löschen (Mockup M09 und M14, US-05)

// Das Modul gibt es nicht mehr (z. B. in einem zweiten Tab gelöscht): roter Toast und zurück zur Liste.
// redirect() wirft eine Ausnahme: Nach dem Aufruf läuft die Action nicht weiter, darum darf der Code
// danach ohne weitere Prüfung mit dem Modul arbeiten (wie bei error() in den load-Funktionen).
function nichtGefunden(cookies) {
	setzeFlash(cookies, 'fehler', MODUL_NICHT_GEFUNDEN);
	redirect(303, '/module');
}

export async function load({ locals, params }) {
	const modul = await db.getModule(locals.user.id, params.id);
	if (!modul) error(404, 'Modul nicht gefunden');

	const { _id, name, kuerzel, semester, ects, dozierende, farbe } = modul;
	return {
		modul: { _id, name, kuerzel, semester, ects, dozierende, farbe },
		// Für die Rückfrage vor dem Löschen (D30): Wie viele Abgaben gehen mit?
		abgabenAnzahl: await db.countDeadlinesOfModule(locals.user.id, params.id),
		// Das gespeicherte Semester bleibt wählbar, auch wenn es weit zurückliegt
		semesterOptionen: semesterOptionen(aktuellesSemester(heuteZuerich()), semester)
	};
}

export const actions = {
	speichern: async ({ request, cookies, locals, params }) => {
		const bestehende = await db.getModules(locals.user.id);
		if (!bestehende.some((modul) => modul._id === params.id)) nichtGefunden(cookies);

		const daten = Object.fromEntries(await request.formData());
		const { ok, fehler, werte } = pruefeModul(daten);
		if (!ok) return fail(400, { fehler, werte });

		// Eigene ID ausnehmen: Das Modul darf sein eigenes Kürzel behalten
		if (!istKuerzelFrei(bestehende, werte.kuerzel, werte.semester, params.id)) {
			return fail(400, {
				fehler: { kuerzel: `Kürzel ${werte.kuerzel} existiert in ${werte.semester} bereits.` },
				werte
			});
		}

		const modul = await db.updateModule(locals.user.id, params.id, werte);
		if (!modul) nichtGefunden(cookies);

		setzeFlash(cookies, 'erfolg', speichernMeldung(modul.kuerzel));
		redirect(303, `/module?semester=${modul.semester}`);
	},

	loeschen: async ({ cookies, locals, params }) => {
		// Erst lesen, um das Kürzel für die Meldung zu kennen; danach ist das Modul weg
		const modul = await db.getModule(locals.user.id, params.id);
		if (!modul) nichtGefunden(cookies);

		const anzahlAbgaben = await db.deleteModule(locals.user.id, params.id);
		if (anzahlAbgaben === null) nichtGefunden(cookies);

		setzeFlash(cookies, 'erfolg', loeschMeldung(modul.kuerzel, anzahlAbgaben));
		// Wie nach dem Speichern: zurück in das Semester des gelöschten Moduls
		redirect(303, `/module?semester=${modul.semester}`);
	}
};
