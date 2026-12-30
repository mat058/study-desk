import db from '#lib/server/db.js';
import {
	ARTEN,
	dauerText,
	datumMitTag,
	neusteZuerst,
	waehlbareModule,
	wochenSummen,
	zielProzent
} from '#lib/lernzeit.js';
import { aktuellesSemester } from '#lib/semester.js';
import { heuteZuerich } from '#lib/datum.js';

// Lernzeit (Mockup M11, US-33 bis US-35)

// So viele Sessions zeigt die Tabelle ohne «Alle anzeigen»
const ANZAHL_SESSIONS = 10;

export async function load({ locals, url }) {
	const userId = locals.user.id;
	const [module, sessions, konto] = await Promise.all([
		db.getModules(userId),
		db.getLernzeiten(userId),
		db.getKontoEinstellungen(userId)
	]);
	const modulNachId = new Map(module.map((modul) => [modul._id, modul]));
	const alle = url.searchParams.get('alle') === '1';

	const zeile = ({ _id, moduleId, datum, minuten, notiz, art }) => {
		const { kuerzel = '?', name = '', farbe } = modulNachId.get(moduleId) ?? {};
		return {
			_id,
			modul: { kuerzel, name, farbe },
			datumText: datumMitTag(datum),
			notiz,
			dauer: dauerText(minuten),
			art: ARTEN[art] ?? ARTEN.manuell
		};
	};

	const sortiert = neusteZuerst(sessions);
	const semester = aktuellesSemester(heuteZuerich());
	const woche = wochenSummen(sessions, waehlbareModule(module, semester));
	const ziel = konto.wochenzielStunden;
	return {
		semester,
		total: dauerText(woche.total),
		ziel: ziel === null ? null : { stunden: ziel, prozent: zielProzent(woche.total, ziel) },
		woche: woche.zeilen.map(({ modul: { _id, kuerzel, name, farbe }, minuten, anteil }) => ({
			_id,
			kuerzel,
			name,
			farbe,
			dauer: dauerText(minuten),
			anteil
		})),
		sessions: (alle ? sortiert : sortiert.slice(0, ANZAHL_SESSIONS)).map(zeile),
		anzahl: sortiert.length,
		gekuerzt: !alle && sortiert.length > ANZAHL_SESSIONS
	};
}
