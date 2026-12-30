import { error, fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeAbgabe } from '#lib/validierung.js';
import { formatiereWoche, terminArt } from '#lib/datum.js';
import {
	modulOptionen,
	abgabeGespeichert,
	abgabeGeloescht,
	gueltigerStatus,
	bleibtGanzeWoche,
	leseFilter,
	filterParameter,
	filterAdresse,
	ABGABE_NICHT_GEFUNDEN
} from '#lib/abgaben.js';

// Abgabe bearbeiten und löschen (Mockup M06 und M14, US-10, US-11)

// Die Abgabe gibt es nicht mehr (z. B. in einem zweiten Tab gelöscht): roter Toast, zurück zur Liste.
// redirect() wirft eine Ausnahme: Nach dem Aufruf läuft die Action nicht weiter.
function nichtGefunden(cookies) {
	setzeFlash(cookies, 'fehler', ABGABE_NICHT_GEFUNDEN);
	redirect(303, '/abgaben');
}

// Wohin führen Speichern, Löschen und Abbrechen? Kam man aus dem Modul-Space (?von=modul), dorthin:
// immer der Space des Moduls der Abgabe aus der Datenbank, nie ein Wert aus der Adresse. Sonst in die
// Termine, mit den geprüften Filtern aus der Adresse (so bleibt man im selben Kalender-Monat, 10i).
function ziel(url, moduleId, module) {
	if (url.searchParams.get('von') === 'modul') return `/module/${moduleId}`;
	return filterAdresse(leseFilter(url.searchParams, module));
}

export async function load({ locals, params, url }) {
	const userId = locals.user.id;
	const [abgabe, module] = await Promise.all([
		db.getDeadline(userId, params.id),
		db.getModules(userId)
	]);
	// Fremde oder ungültige ID ergibt null → 404 (US-03)
	if (!abgabe) error(404, 'Termin nicht gefunden');

	const { _id, moduleId, titel, typ, datum, zeit, prioritaet, status, notiz } = abgabe;
	const { ort, gewichtung, bewertung, note, bestanden, hinweis, ganzeWoche } = abgabe;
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
			// Nur zum Anzeigen: Ob es dabei bleibt, entscheidet bleibtGanzeWoche
			woche: ganzeWoche === true ? formatiereWoche(datum) : '',
			terminArt: terminArt(datum)
		},
		modulOptionen: modulOptionen(module),
		// Dieselben Angaben gehen an die Actions weiter, damit sie dasselbe Ziel finden
		rueckweg:
			url.searchParams.get('von') === 'modul'
				? 'von=modul'
				: filterParameter(leseFilter(url.searchParams, module)).toString(),
		abbrechenHref: ziel(url, moduleId, module)
	};
}

export const actions = {
	speichern: async ({ request, cookies, locals, params, url }) => {
		const userId = locals.user.id;
		// Das bisherige Datum braucht es für die Meldung (H6)
		const vorher = await db.getDeadline(userId, params.id);
		if (!vorher) nichtGefunden(cookies);

		const daten = Object.fromEntries(await request.formData());
		const { ok, fehler, werte } = pruefeAbgabe(daten);
		// Ereignisse kennen kein «In Arbeit» (D52): deckt Typwechsel und manipulierte Anfragen ab
		werte.status = gueltigerStatus(werte.typ, werte.status);
		if (!ok) return fail(400, { fehler, werte });
		if (vorher.ganzeWoche) werte.ganzeWoche = bleibtGanzeWoche(vorher, werte);

		// null heisst hier: das gewählte Modul gehört nicht dem User (die Abgabe gibt es ja)
		const abgabe = await db.updateDeadline(userId, params.id, werte);
		if (!abgabe) {
			return fail(400, { fehler: { moduleId: 'Bitte ein Modul wählen.' }, werte });
		}

		setzeFlash(cookies, 'erfolg', abgabeGespeichert(abgabe, vorher.datum));
		redirect(303, ziel(url, abgabe.moduleId, await db.getModules(userId)));
	},

	loeschen: async ({ cookies, locals, params, url }) => {
		const userId = locals.user.id;
		// Erst lesen, um den Titel für die Meldung zu kennen
		const abgabe = await db.getDeadline(userId, params.id);
		if (!abgabe) nichtGefunden(cookies);

		if (!(await db.deleteDeadline(userId, params.id))) nichtGefunden(cookies);

		setzeFlash(cookies, 'erfolg', abgabeGeloescht(abgabe.titel));
		redirect(303, ziel(url, abgabe.moduleId, await db.getModules(userId)));
	}
};
