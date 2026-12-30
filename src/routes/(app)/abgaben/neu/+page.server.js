import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { typAusName } from '#lib/module.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeAbgabe } from '#lib/validierung.js';
import { STANDARD_TYP, STANDARD_PRIORITAET, STANDARD_STATUS } from '#lib/konstanten.js';
import {
	modulOptionen,
	abgabeGespeichert,
	gueltigerStatus,
	leseFilter,
	filterAdresse,
	ausgeblendetHinweis
} from '#lib/abgaben.js';

// Kam man mit «+ Termin» aus den Terminen (H4), führen Speichern und Abbrechen in dieselbe Ansicht. Die
// Werte aus der Adresse prüft leseFilter, eine fertige Adresse kommt nie vom Browser.
const ausTerminen = (url) => url.searchParams.get('von') === 'termine';

// Wohin führt «Abbrechen»? In die Ansicht der Termine oder in den Modul-Space, sonst '' (= Liste)
function abbrechenZiel(url, module, vorauswahl) {
	if (ausTerminen(url)) return filterAdresse(leseFilter(url.searchParams, module));
	return vorauswahl ? `/module/${vorauswahl}` : '';
}

// Formular «Neue Abgabe» (Mockup M06, US-09)
export async function load({ locals, url }) {
	const module = await db.getModules(locals.user.id);

	// ?modul=<id> wählt ein Modul vor (für den Modul-Space, AP 8); nur eigene Module gelten.
	// Mit «von=termine» ist «modul» dagegen der Filter der Liste.
	const gewuenscht = ausTerminen(url) ? null : url.searchParams.get('modul');
	const vorauswahl = module.some((modul) => modul._id === gewuenscht) ? gewuenscht : '';

	// «+ Termin» bei einem Leistungsnachweis füllt Name und, wenn aus dem Namen klar, den Typ vor (10r)
	const titel = (url.searchParams.get('titel') ?? '').slice(0, 120);

	return {
		hatModule: module.length > 0,
		// Kommt man aus dem Modul-Space (?modul=<id>), führt «Speichern» und «Abbrechen» dorthin zurück (AP 8)
		zurueck: abbrechenZiel(url, module, vorauswahl),
		modulOptionen: modulOptionen(module),
		werte: {
			moduleId: vorauswahl,
			titel,
			typ: typAusName(titel) || STANDARD_TYP,
			terminArt: 'datum',
			datum: '',
			zeit: '',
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

		const meldung = abgabeGespeichert(abgabe);
		// Kam man aus dem Modul-Space (?modul=… in der Adresse), geht es dorthin zurück – in den Space des
		// Moduls, in dem die Abgabe jetzt wirklich steht. Die ID kommt aus der Datenbank (db.js hat geprüft,
		// dass das Modul dem User gehört), nicht aus dem Formular: keine Umleitung auf fremde Adressen.
		if (ausTerminen(url)) {
			const filter = leseFilter(url.searchParams, await db.getModules(locals.user.id));
			setzeFlash(cookies, 'erfolg', meldung + ausgeblendetHinweis(abgabe, filter));
			redirect(303, filterAdresse(filter));
		}
		setzeFlash(cookies, 'erfolg', meldung);
		redirect(303, url.searchParams.has('modul') ? `/module/${abgabe.moduleId}` : '/abgaben');
	}
};
