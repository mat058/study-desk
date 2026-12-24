import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { notenUebersicht } from '#lib/noten.js';
import { pruefeModulNote, pruefeAssessmentBis } from '#lib/validierung.js';
import { aktuellesSemester, vergangeneSemester } from '#lib/semester.js';
import { heuteZuerich } from '#lib/datum.js';

// So viele Semester stehen zur Auswahl (6 Jahre, reicht auch für ein Teilzeitstudium)
const SEMESTER_AUSWAHL = 12;

// Noten (Mockup M20, US-31/US-32). «?modul=<id>» öffnet das Notenfeld in der Zeile (geht ohne
// JavaScript), «?semester=HS26» hält nach dem Speichern die betroffene Karte offen.
export async function load({ locals, url }) {
	const userId = locals.user.id;
	const [module, assessmentBis] = await Promise.all([
		db.getAlleModule(userId),
		db.getAssessmentBis(userId)
	]);
	const laufend = aktuellesSemester(heuteZuerich());
	return {
		...notenUebersicht(module, assessmentBis, laufend),
		laufend,
		assessmentBis,
		semesterOptionen: vergangeneSemester(laufend, SEMESTER_AUSWAHL, assessmentBis),
		bearbeiten: url.searchParams.get('modul'),
		offen: url.searchParams.get('semester')
	};
}

export const actions = {
	// Endnote eines Moduls; leer löscht sie. Fremde oder unbekannte IDs ändern nichts.
	note: async ({ request, cookies, locals }) => {
		const daten = Object.fromEntries(await request.formData());
		const id = String(daten.id ?? '');
		const { ok, fehler, werte } = pruefeModulNote(daten);
		if (!ok) return fail(400, { id, fehler, werte });

		const modul = await db.setzeModulNote(locals.user.id, id, werte.note);
		if (!modul) {
			setzeFlash(cookies, 'fehler', 'Modul nicht gefunden – vielleicht wurde es schon gelöscht.');
			redirect(303, '/noten');
		}
		setzeFlash(
			cookies,
			'erfolg',
			werte.note === ''
				? `Note von «${modul.name}» entfernt.`
				: `Note für «${modul.name}» gespeichert.`
		);
		redirect(303, `/noten?semester=${modul.semester}#modul-${modul._id}`);
	},

	assessment: async ({ request, cookies, locals }) => {
		const daten = Object.fromEntries(await request.formData());
		const { ok, fehler, werte } = pruefeAssessmentBis(daten);
		if (!ok) return fail(400, { fehler });
		await db.setzeAssessmentBis(locals.user.id, werte.assessmentBis);
		setzeFlash(cookies, 'erfolg', 'Assessment gespeichert.');
		redirect(303, '/noten');
	}
};
