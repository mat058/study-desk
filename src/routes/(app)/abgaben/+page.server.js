import { redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { aktuellesSemester } from '#lib/semester.js';
import { heuteZuerich } from '#lib/datum.js';
import {
	STATUS_FILTER,
	TYP_FILTER,
	SORTIERUNGEN,
	leseFilter,
	filterAktiv,
	sortiereAbgaben,
	filterAdresse,
	filtereAbgaben,
	zaehleEintraege,
	pruefeStatuswechsel,
	statusMeldung,
	ruecksprungZiel,
	bereiteZeileAuf,
	ABGABE_NICHT_GEFUNDEN
} from '#lib/abgaben.js';

// Abgaben als Liste (Mockup M04, US-09–US-13) oder Kanban (M05, 10a, D43). Zwei Datenbank-Aufrufe
// (Module, Abgaben), gefiltert und sortiert wird in abgaben.js (D44). Filter und Ansicht kommen aus der Adresse
// (?status=…&modul=…&typ=…&q=…&sort=…&ansicht=kanban), so funktionieren sie ohne JavaScript
// (normales GET-Formular, Links).
export async function load({ locals, url }) {
	const userId = locals.user.id;
	const module = await db.getModules(userId);
	const abgaben = await db.getDeadlines(userId);

	// Werte aus der Adresse sind Benutzereingabe: nur bekannte Filter und eigene Module gelten
	const filter = leseFilter(url.searchParams, module);
	const sichtbar = filtereAbgaben(abgaben, filter);
	const modulNachId = new Map(module.map((modul) => [modul._id, modul]));
	const jetzt = new Date();
	// Reihenfolge: erst filtern, dann sortieren. Das Kanban gruppiert danach nach Status – so gilt die
	// Sortierung innerhalb jeder Spalte
	const zeilen = sortiereAbgaben(
		sichtbar.map((abgabe) => bereiteZeileAuf(abgabe, modulNachId, jetzt)),
		filter.sort
	);
	const kanban = filter.ansicht === 'kanban';

	return {
		abgaben: zeilen,
		filter,
		// Umschalter Liste | Kanban: Modul, Typ, Suche und Sortierung bleiben beim Wechsel. Der
		// Status-Filter gilt nur in der Liste – zurück aus dem Kanban gilt wieder der Standard
		// (Offen + In Arbeit).
		ansichten: [
			{
				wert: 'liste',
				label: 'Liste',
				adresse: filterAdresse({
					...filter,
					status: kanban ? 'aktiv' : filter.status,
					ansicht: 'liste'
				})
			},
			{
				wert: 'kanban',
				label: 'Kanban',
				adresse: filterAdresse({ ...filter, ansicht: 'kanban' })
			}
		],
		// Leer-Zustand: alle Filter weg und auch Erledigte zeigen, in derselben Ansicht
		zuruecksetzen: filterAdresse({ status: 'alle', ansicht: filter.ansicht }),
		// Link neben dem Filter: zurück zu den Standardwerten, nur wenn ein Filter abweicht
		filterAktiv: filterAktiv(filter),
		standardAdresse: filterAdresse({ ansicht: filter.ansicht }),
		// «7 von 12 Einträgen · HS26» (Mockup-Befund 4)
		kopfzeile: `${zaehleEintraege(sichtbar.length, abgaben.length)} · ${aktuellesSemester(heuteZuerich())}`,
		hatAbgaben: abgaben.length > 0,
		hatModule: module.length > 0,
		statusOptionen: STATUS_FILTER,
		modulFilterOptionen: [
			{ wert: 'alle', label: 'Alle Module' },
			...module.map((modul) => ({ wert: modul._id, label: `${modul.kuerzel} – ${modul.name}` }))
		],
		typOptionen: TYP_FILTER,
		sortOptionen: SORTIERUNGEN
	};
}

// Die Abgabe gibt es nicht mehr (z. B. in einem zweiten Tab gelöscht): roter Toast, zurück zur Liste.
// redirect() wirft eine Ausnahme, danach läuft die Action nicht weiter.
function nichtGefunden(cookies) {
	setzeFlash(cookies, 'fehler', ABGABE_NICHT_GEFUNDEN);
	redirect(303, '/abgaben');
}

export const actions = {
	// Status-Auswahl einer Zeile und Ziehen im Kanban (US-12, D52). Das Formular schickt die ID, den
	// angezeigten Status («von») und den gewünschten («ziel»). Beides prüft pruefeStatuswechsel gegen den
	// gespeicherten Termin: nur erlaubte Werte, und nichts, wenn die Anzeige veraltet ist. Das Feld
	// «status» ist der Status-FILTER der Liste, nicht der neue Status.
	status: async ({ request, cookies, locals }) => {
		const daten = await request.formData();
		const userId = locals.user.id;

		const abgabe = await db.getDeadline(userId, String(daten.get('id') ?? ''));
		if (!abgabe) nichtGefunden(cookies);

		// Filterwerte sind Benutzereingabe (versteckte Felder mit denselben Namen wie in der Adresse):
		// wieder prüfen, mit derselben Funktion wie in load
		const module = await db.getModules(userId);
		const filter = leseFilter(daten, module);

		const wechsel = pruefeStatuswechsel(abgabe, daten.get('von'), daten.get('ziel'));
		if (wechsel.fehler) setzeFlash(cookies, 'fehler', wechsel.fehler);
		if (wechsel.status) {
			const geaendert = await db.updateDeadline(userId, abgabe._id, { status: wechsel.status });
			if (!geaendert) nichtGefunden(cookies);

			// Toast nur, wenn die Zeile wegen des Filters aus der Liste verschwindet; sonst sieht man
			// die Änderung direkt in der Zeile (kein Toast bei jedem Klick).
			const meldung = statusMeldung(abgabe.titel, wechsel.status, filter);
			if (meldung) setzeFlash(cookies, 'erfolg', meldung);
		}

		// Zurück in dieselbe gefilterte Liste oder in den Modul-Space, aus dem geklickt wurde (AP 8).
		// Im Modul-Space springt der Anker zur Zeile, sonst wäre die Gruppe «Übungen» wieder zu (10l).
		const ziel = ruecksprungZiel(daten.get('zurueck'), filter, module);
		redirect(303, ziel.startsWith('/module/') ? `${ziel}#termin-${abgabe._id}` : ziel);
	}
};
