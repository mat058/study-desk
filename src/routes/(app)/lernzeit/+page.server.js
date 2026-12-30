import db from '#lib/server/db.js';
import { ARTEN, dauerText, datumMitTag, neusteZuerst } from '#lib/lernzeit.js';

// Lernzeit (Mockup M11, US-33 bis US-35)

// So viele Sessions zeigt die Tabelle ohne «Alle anzeigen»
const ANZAHL_SESSIONS = 10;

export async function load({ locals, url }) {
	const userId = locals.user.id;
	const [module, sessions] = await Promise.all([db.getModules(userId), db.getLernzeiten(userId)]);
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
	return {
		sessions: (alle ? sortiert : sortiert.slice(0, ANZAHL_SESSIONS)).map(zeile),
		anzahl: sortiert.length,
		gekuerzt: !alle && sortiert.length > ANZAHL_SESSIONS
	};
}
