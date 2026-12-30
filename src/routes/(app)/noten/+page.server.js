import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { notenUebersicht } from '#lib/noten.js';
import { pruefeModulNote } from '#lib/validierung.js';
import { istDemoKonto } from '#lib/demo.js';
import { aktuellesSemester, vergangeneSemester, SEMESTER_AUSWAHL } from '#lib/semester.js';
import { heuteZuerich } from '#lib/datum.js';

// Noten (Mockup M20, US-31/US-32). «?modul=<id>» öffnet das Notenfeld in der Zeile (geht ohne
// JavaScript), «?semester=HS26» hält nach dem Speichern die betroffene Karte offen.
export async function load({ locals, url }) {
	const userId = locals.user.id;
	const [module, { assessmentBis, minusGrenzen }] = await Promise.all([
		db.getAlleModule(userId),
		db.getKontoEinstellungen(userId)
	]);
	const laufend = aktuellesSemester(heuteZuerich());
	return {
		...notenUebersicht(module, assessmentBis, laufend, minusGrenzen),
		laufend,
		assessmentBis,
		istDemo: istDemoKonto(locals.user.email),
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
	}
};
