import { error } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { bereiteZeileAuf } from '#lib/abgaben.js';
import { abgabenProModul } from '#lib/dashboard.js';

// Modul-Space (Mockup M08, US-06, US-14): Moduldaten, Mini-Kennzahlen und alle Abgaben des Moduls.
// Fremde oder ungültige IDs ergeben null → 404 (US-03): man erfährt nicht, ob die ID existiert.
export async function load({ locals, params }) {
	const userId = locals.user.id;
	const modul = await db.getModule(userId, params.id);
	if (!modul) error(404, 'Modul nicht gefunden');

	// Nur die Abgaben dieses Moduls; db.js filtert nach userId UND moduleId, sortiert nach Datum
	const abgaben = await db.getDeadlines(userId, { moduleId: modul._id });
	const jetzt = new Date();
	const modulNachId = new Map([[modul._id, modul]]);
	const zaehler = abgabenProModul(abgaben, jetzt)[modul._id] ?? {
		offen: 0,
		ueberfaellig: 0,
		erledigt: 0,
		gesamt: 0
	};

	const { _id, name, kuerzel, semester, ects, dozierende, farbe } = modul;
	return {
		modul: { _id, name, kuerzel, semester, ects, dozierende, farbe },
		abgaben: abgaben.map((abgabe) => bereiteZeileAuf(abgabe, modulNachId, jetzt)),
		zaehler: {
			offen: zaehler.offen - zaehler.ueberfaellig,
			ueberfaellig: zaehler.ueberfaellig,
			erledigt: zaehler.erledigt,
			gesamt: zaehler.gesamt
		}
	};
}
