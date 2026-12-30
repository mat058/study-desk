import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeNachtrag } from '#lib/validierung.js';
import { istNameFrei } from '#lib/noten.js';
import { istDemoKonto } from '#lib/demo.js';
import {
	aktuellesSemester,
	vergangeneSemester,
	vorigesSemester,
	SEMESTER_AUSWAHL
} from '#lib/semester.js';
import { heuteZuerich } from '#lib/datum.js';

// Frühere Semester nachtragen (Mockup M21, US-31). Eigene Seite statt Overlay, damit es ohne
// JavaScript geht.
export async function load({ locals }) {
	const aktuell = aktuellesSemester(heuteZuerich());
	const assessmentBis = await db.getAssessmentBis(locals.user.id);
	return {
		semesterOptionen: vergangeneSemester(aktuell, SEMESTER_AUSWAHL, assessmentBis),
		// Gefragt wird nur, bis es gesetzt ist (D63); im Demo-Konto nie
		frageAssessment: assessmentBis === '' && !istDemoKonto(locals.user.email),
		// Vorgabe: das letzte abgeschlossene Semester
		werte: { semester: vorigesSemester(aktuell), assessmentBis, zeilen: [] }
	};
}

export const actions = {
	speichern: async ({ request, cookies, locals }) => {
		const userId = locals.user.id;
		const { ok, fehler, werte } = pruefeNachtrag(Object.fromEntries(await request.formData()));

		// Ein Modul, das es im Semester schon gibt, würde doppelt zählen
		const bestehende = await db.getAlleModule(userId);
		werte.zeilen.forEach((zeile, i) => {
			if (!fehler[`name-${i}`] && !istNameFrei(bestehende, zeile.name, werte.semester)) {
				fehler[`name-${i}`] = `«${zeile.name}» gibt es im ${werte.semester} schon.`;
			}
		});

		// Alles oder nichts
		if (!ok || Object.keys(fehler).length > 0) {
			return fail(400, {
				fehler,
				werte,
				meldung:
					fehler.formular ?? 'Noch nichts gespeichert: Bitte die markierten Felder korrigieren.'
			});
		}

		const anzahl = await db.createNotenModule(userId, werte.semester, werte.zeilen);
		// Nur erstmals setzen: Ein fehlendes oder veraltetes Feld überschreibt so nichts (D63)
		if (
			werte.assessmentBis !== '' &&
			!istDemoKonto(locals.user.email) &&
			(await db.getAssessmentBis(userId)) === ''
		) {
			await db.setzeAssessmentBis(userId, werte.assessmentBis);
		}
		setzeFlash(cookies, 'erfolg', `${anzahl} ${anzahl === 1 ? 'Modul' : 'Module'} nachgetragen.`);
		redirect(303, `/noten?semester=${werte.semester}`);
	}
};
