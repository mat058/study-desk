import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeAbgabe } from '#lib/validierung.js';
import {
	STANDARD_TYP,
	STANDARD_ZEIT,
	STANDARD_PRIORITAET,
	STANDARD_STATUS
} from '#lib/konstanten.js';
import { modulOptionen, abgabeGespeichert, gueltigerStatus } from '#lib/abgaben.js';

// Formular «Neue Abgabe» (Mockup M06, US-09)
export async function load({ locals, url }) {
	const module = await db.getModules(locals.user.id);

	// ?modul=<id> wählt ein Modul vor (für den Modul-Space, AP 8); nur eigene Module gelten
	const gewuenscht = url.searchParams.get('modul');
	const vorauswahl = module.some((modul) => modul._id === gewuenscht) ? gewuenscht : '';

	return {
		hatModule: module.length > 0,
		// Kommt man aus dem Modul-Space (?modul=<id>), führt «Speichern» und «Abbrechen» dorthin zurück (AP 8)
		zurueck: vorauswahl ? `/module/${vorauswahl}` : '',
		modulOptionen: modulOptionen(module),
		werte: {
			moduleId: vorauswahl,
			titel: '',
			typ: STANDARD_TYP,
			terminArt: 'datum',
			datum: '',
			zeit: STANDARD_ZEIT,
			prioritaet: STANDARD_PRIORITAET,
			status: STANDARD_STATUS,
			notiz: ''
		}
	};
}

export const actions = {
	default: async ({ request, cookies, locals, url }) => {
		const daten = Object.fromEntries(await request.formData());

		const { ok, fehler, werte } = pruefeAbgabe(daten);
		// Ereignisse kennen kein «In Arbeit» (D52)
		werte.status = gueltigerStatus(werte.typ, werte.status);
		if (!ok) return fail(400, { fehler, werte });

		// db.js prüft, dass das Modul dem User gehört; sonst kommt null zurück
		const abgabe = await db.createDeadline(locals.user.id, werte);
		if (!abgabe) {
			return fail(400, { fehler: { moduleId: 'Bitte ein Modul wählen.' }, werte });
		}

		setzeFlash(cookies, 'erfolg', abgabeGespeichert(abgabe.titel));
		// Kam man aus dem Modul-Space (?modul=… in der Adresse), geht es dorthin zurück – in den Space des
		// Moduls, in dem die Abgabe jetzt wirklich steht. Die ID kommt aus der Datenbank (db.js hat geprüft,
		// dass das Modul dem User gehört), nicht aus dem Formular: keine Umleitung auf fremde Adressen.
		redirect(303, url.searchParams.has('modul') ? `/module/${abgabe.moduleId}` : '/abgaben');
	}
};
