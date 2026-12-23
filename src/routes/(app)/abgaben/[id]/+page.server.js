import { error, fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeAbgabe } from '#lib/validierung.js';
import { terminArt } from '#lib/datum.js';
import {
	modulOptionen,
	abgabeGespeichert,
	abgabeGeloescht,
	gueltigerStatus,
	ABGABE_NICHT_GEFUNDEN
} from '#lib/abgaben.js';

// Abgabe bearbeiten und löschen (Mockup M06 und M14, US-10, US-11)

// Die Abgabe gibt es nicht mehr (z. B. in einem zweiten Tab gelöscht): roter Toast, zurück zur Liste.
// redirect() wirft eine Ausnahme: Nach dem Aufruf läuft die Action nicht weiter.
function nichtGefunden(cookies) {
	setzeFlash(cookies, 'fehler', ABGABE_NICHT_GEFUNDEN);
	redirect(303, '/abgaben');
}

// Kam man aus dem Modul-Space (?von=modul), führen Speichern, Löschen und Abbrechen dorthin zurück.
// Das Ziel ist immer der Space des Moduls der Abgabe aus der Datenbank, nie ein Wert aus dem Formular.
function ziel(url, moduleId) {
	return url.searchParams.get('von') === 'modul' ? `/module/${moduleId}` : '/abgaben';
}

export async function load({ locals, params, url }) {
	const userId = locals.user.id;
	// Fremde oder ungültige ID ergibt null → 404 (US-03)
	const abgabe = await db.getDeadline(userId, params.id);
	if (!abgabe) error(404, 'Termin nicht gefunden');

	const module = await db.getModules(userId);
	const { _id, moduleId, titel, typ, datum, zeit, prioritaet, status, notiz } = abgabe;
	const { ort, gewichtung, bewertung, note, bestanden, hinweis } = abgabe;
	return {
		abgabe: {
			_id,
			moduleId,
			titel,
			typ,
			datum,
			zeit,
			prioritaet,
			status: gueltigerStatus(typ, status),
			notiz,
			ort,
			gewichtung,
			bewertung,
			note,
			bestanden,
			hinweis,
			terminArt: terminArt(datum)
		},
		modulOptionen: modulOptionen(module),
		vonModul: url.searchParams.get('von') === 'modul',
		abbrechenHref: ziel(url, moduleId)
	};
}

export const actions = {
	speichern: async ({ request, cookies, locals, params, url }) => {
		const userId = locals.user.id;
		if (!(await db.getDeadline(userId, params.id))) nichtGefunden(cookies);

		const daten = Object.fromEntries(await request.formData());
		const { ok, fehler, werte } = pruefeAbgabe(daten);
		// Ereignisse kennen kein «In Arbeit» (D52): deckt Typwechsel und manipulierte Anfragen ab
		werte.status = gueltigerStatus(werte.typ, werte.status);
		if (!ok) return fail(400, { fehler, werte });

		// null heisst hier: das gewählte Modul gehört nicht dem User (die Abgabe gibt es ja)
		const abgabe = await db.updateDeadline(userId, params.id, werte);
		if (!abgabe) {
			return fail(400, { fehler: { moduleId: 'Bitte ein Modul wählen.' }, werte });
		}

		setzeFlash(cookies, 'erfolg', abgabeGespeichert(abgabe.titel));
		redirect(303, ziel(url, abgabe.moduleId));
	},

	loeschen: async ({ cookies, locals, params, url }) => {
		const userId = locals.user.id;
		// Erst lesen, um den Titel für die Meldung zu kennen
		const abgabe = await db.getDeadline(userId, params.id);
		if (!abgabe) nichtGefunden(cookies);

		if (!(await db.deleteDeadline(userId, params.id))) nichtGefunden(cookies);

		setzeFlash(cookies, 'erfolg', abgabeGeloescht(abgabe.titel));
		redirect(303, ziel(url, abgabe.moduleId));
	}
};
