import { redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { aktuellesSemester } from '#lib/semester.js';
import { heuteZuerich } from '#lib/datum.js';
import {
	STATUS_FILTER,
	waehleStatusFilter,
	waehleModulFilter,
	filtereAbgaben,
	zaehleEintraege,
	filterAdresse,
	naechsterStatus,
	bereiteZeileAuf,
	ABGABE_NICHT_GEFUNDEN
} from '#lib/abgaben.js';

// Liste der Abgaben (Mockup M04, US-09–US-13). Zwei Datenbank-Aufrufe (Module, Abgaben),
// gefiltert wird in abgaben.js. Die Filter kommen aus der Adresse (?status=…&modul=…),
// so funktionieren sie ohne JavaScript (normales GET-Formular).
export async function load({ locals, url }) {
	const userId = locals.user.id;
	const [module, abgaben] = await Promise.all([db.getModules(userId), db.getDeadlines(userId)]);

	// Werte aus der Adresse sind Benutzereingabe: nur bekannte Filter und eigene Module gelten
	const filter = {
		status: waehleStatusFilter(url.searchParams.get('status')),
		modulId: waehleModulFilter(url.searchParams.get('modul'), module)
	};
	const sichtbar = filtereAbgaben(abgaben, filter);
	const modulNachId = new Map(module.map((modul) => [modul._id, modul]));
	const jetzt = new Date();

	return {
		abgaben: sichtbar.map((abgabe) => bereiteZeileAuf(abgabe, modulNachId, jetzt)),
		filter,
		// «7 von 12 Einträgen · HS26» (Mockup-Befund 4)
		kopfzeile: `${zaehleEintraege(sichtbar.length, abgaben.length)} · ${aktuellesSemester(heuteZuerich())}`,
		hatAbgaben: abgaben.length > 0,
		hatModule: module.length > 0,
		statusOptionen: STATUS_FILTER,
		modulFilterOptionen: [
			{ wert: 'alle', label: 'Alle Module' },
			...module.map((modul) => ({ wert: modul._id, label: `${modul.kuerzel} – ${modul.name}` }))
		]
	};
}

// Die Abgabe gibt es nicht mehr (z. B. in einem zweiten Tab gelöscht): roter Toast, zurück zur Liste.
// redirect() wirft eine Ausnahme, danach läuft die Action nicht weiter.
function nichtGefunden(cookies) {
	setzeFlash(cookies, 'fehler', ABGABE_NICHT_GEFUNDEN);
	redirect(303, '/abgaben');
}

export const actions = {
	// Status-Button einer Zeile (US-12). Das Formular schickt nur die ID: Den nächsten Status rechnet
	// der Server selbst aus dem gespeicherten Status. So kann niemand über das Formular einen Wert
	// einschleusen, und zwei schnelle Klicks gehen der Reihe nach weiter statt durcheinander.
	status: async ({ request, cookies, locals }) => {
		const daten = await request.formData();
		const userId = locals.user.id;

		const abgabe = await db.getDeadline(userId, String(daten.get('id') ?? ''));
		if (!abgabe) nichtGefunden(cookies);

		const geaendert = await db.updateDeadline(userId, abgabe._id, {
			status: naechsterStatus(abgabe.status)
		});
		if (!geaendert) nichtGefunden(cookies);

		// Zurück in dieselbe gefilterte Liste; die Filterwerte werden wieder geprüft (Benutzereingabe).
		// Kein Toast: Die Zeile ändert sich sichtbar (Vorentscheid AP 6).
		const module = await db.getModules(userId);
		redirect(
			303,
			filterAdresse({
				status: waehleStatusFilter(daten.get('filterStatus')),
				modulId: waehleModulFilter(daten.get('filterModul'), module)
			})
		);
	}
};
