import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeSession } from '#lib/validierung.js';
import { modulOptionen } from '#lib/abgaben.js';
import { dauerText, waehlbareModule } from '#lib/lernzeit.js';
import { aktuellesSemester } from '#lib/semester.js';
import { heuteZuerich } from '#lib/datum.js';

// Lernsession nachtragen (US-34)

async function auswahl(userId, heute) {
	return waehlbareModule(await db.getModules(userId), aktuellesSemester(heute));
}

export async function load({ locals }) {
	const heute = heuteZuerich();
	const module = await auswahl(locals.user.id, heute);
	return {
		heute,
		modulOptionen: modulOptionen(module),
		werte: { moduleId: module[0]?._id ?? '', datum: heute, stunden: '', minuten: '', notiz: '' }
	};
}

export const actions = {
	speichern: async ({ request, cookies, locals }) => {
		const userId = locals.user.id;
		const heute = heuteZuerich();
		const daten = Object.fromEntries(await request.formData());
		const module = await auswahl(userId, heute);
		const { ok, fehler, werte } = pruefeSession(daten, {
			modulIds: module.map((modul) => modul._id),
			heute
		});
		if (!ok) return fail(400, { fehler, werte });

		const session = await db.createLernzeit(userId, {
			...werte,
			minuten: werte.dauer,
			art: 'manuell'
		});
		if (!session) return fail(400, { fehler: { moduleId: 'Bitte ein Modul wählen.' }, werte });

		setzeFlash(cookies, 'erfolg', `Session gespeichert (${dauerText(session.minuten)}).`);
		redirect(303, '/lernzeit');
	}
};
