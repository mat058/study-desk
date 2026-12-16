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
	gruppiereNachStatus,
	filtereAbgaben,
	zaehleEintraege,
	zielStatus,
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
	// Reihenfolge: erst filtern, dann sortieren, im Kanban danach nach Status gruppieren – so gilt die
	// Sortierung innerhalb jeder Spalte
	const zeilen = sortiereAbgaben(
		sichtbar.map((abgabe) => bereiteZeileAuf(abgabe, modulNachId, jetzt)),
		filter.sort
	);
	const kanban = filter.ansicht === 'kanban';

	return {
		abgaben: zeilen,
		// Im Kanban zusätzlich nach Status verteilt (die gewählte Sortierung bleibt in jeder Spalte)
		spalten: kanban ? gruppiereNachStatus(zeilen) : null,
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
	// Status-Button einer Zeile (US-12). Das Formular schickt die ID und den angezeigten Status («von»),
	// aber nicht den neuen Status: Den rechnet der Server selbst aus dem gespeicherten Status. So kann
	// niemand über das Formular einen beliebigen Wert einschleusen. Stimmt «von» nicht mehr mit dem
	// gespeicherten Status überein (Doppelklick, veralteter zweiter Tab), ändert sich nichts.
	// «richtung» (#74): nur der Wert «zurueck» schaltet einen Schritt zurück, alles andere vorwärts.
	status: async ({ request, cookies, locals }) => {
		const daten = await request.formData();
		const userId = locals.user.id;

		const abgabe = await db.getDeadline(userId, String(daten.get('id') ?? ''));
		if (!abgabe) nichtGefunden(cookies);

		// Filterwerte sind Benutzereingabe (versteckte Felder mit denselben Namen wie in der Adresse):
		// wieder prüfen, mit derselben Funktion wie in load
		const module = await db.getModules(userId);
		const filter = leseFilter(daten, module);

		const neuerStatus = zielStatus(abgabe.status, daten.get('richtung'));
		// Ist das Ziel der aktuelle Status (zurück bei «offen», nur per Hand möglich), gibt es nichts zu speichern
		if (daten.get('von') === abgabe.status && neuerStatus !== abgabe.status) {
			const geaendert = await db.updateDeadline(userId, abgabe._id, { status: neuerStatus });
			if (!geaendert) nichtGefunden(cookies);

			// Toast nur, wenn die Zeile wegen des Filters aus der Liste verschwindet; sonst sieht man
			// die Änderung direkt in der Zeile (kein Toast bei jedem Klick).
			const meldung = statusMeldung(abgabe.titel, neuerStatus, filter);
			if (meldung) setzeFlash(cookies, 'erfolg', meldung);
		}

		// Zurück in dieselbe gefilterte Liste oder in den Modul-Space, aus dem geklickt wurde (AP 8)
		redirect(303, ruecksprungZiel(daten.get('zurueck'), filter, module));
	}
};
