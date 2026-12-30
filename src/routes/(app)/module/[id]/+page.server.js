import { error, fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeAngaben } from '#lib/validierung.js';
import {
	ohneNurKalender,
	bereiteZeileAuf,
	abgabeGespeichert,
	ABGABE_NICHT_GEFUNDEN
} from '#lib/abgaben.js';
import { modulKennzahlen } from '#lib/dashboard.js';

// Modul-Space (Mockup M08, US-06, US-14): Moduldaten, Mini-Kennzahlen und alle Abgaben des Moduls.
// «?termin=<id>» klappt die Details eines Termins auf (D53).
// Fremde oder ungültige IDs ergeben null → 404 (US-03): man erfährt nicht, ob die ID existiert.
export async function load({ locals, params, url }) {
	const userId = locals.user.id;
	// Beides gleichzeitig (#78). Die Abgaben filtert db.js nach userId UND moduleId (sortiert nach
	// Datum): Bei einer fremden ID ist die Liste leer, und die Seite antwortet unten mit 404.
	const [modul, alleTermine] = await Promise.all([
		db.getModule(userId, params.id),
		db.getDeadlines(userId, { moduleId: params.id })
	]);
	if (!modul) error(404, 'Modul nicht gefunden');

	// Die Präsenzpflicht steht nur im Kalender (D63)
	const abgaben = ohneNurKalender(alleTermine);
	const jetzt = new Date();
	const modulNachId = new Map([[modul._id, modul]]);

	// Nur ein Termin aus dieser Liste lässt sich aufklappen: fremde oder unbekannte IDs ergeben null
	const gewaehlt = abgaben.find((abgabe) => abgabe._id === url.searchParams.get('termin'));

	const { _id, name, kuerzel, semester, ects, dozierende, farbe } = modul;
	const { dozierendeEmail } = modul;
	// «Infos zum Modul» (US-17); Module von früher haben diese Felder noch nicht
	const { sprache, praesenz, notizen, leistungsnachweise } = modul;
	return {
		offen: gewaehlt ? detailsVon(gewaehlt) : null,
		modul: {
			_id,
			name,
			kuerzel,
			semester,
			ects,
			dozierende,
			dozierendeEmail,
			farbe,
			sprache,
			praesenz,
			notizen,
			leistungsnachweise
		},
		abgaben: abgaben.map((abgabe) => bereiteZeileAuf(abgabe, modulNachId, jetzt)),
		zaehler: modulKennzahlen(abgaben, jetzt)
	};
}

// Was die aufgeklappten Details eines Termins brauchen (keine userId an den Browser).
// Ältere Einträge haben einzelne Felder noch nicht; `bewertung` bleibt dann undefined, damit
// bewertungVon sie an der Gewichtung erkennt.
function detailsVon(abgabe) {
	const { _id, titel, typ, bewertung } = abgabe;
	return {
		_id,
		titel,
		typ,
		bewertung,
		ort: abgabe.ort ?? '',
		hinweis: abgabe.hinweis ?? '',
		notiz: abgabe.notiz ?? '',
		gewichtung: abgabe.gewichtung ?? '',
		note: abgabe.note ?? '',
		bestanden: abgabe.bestanden ?? ''
	};
}

export const actions = {
	// Speichert Bewertung und eigene Notiz eines Termins (D53). Titel, Datum, Status und Hinweis
	// lassen sich hier nicht ändern: pruefeAngaben gibt nur die erlaubten Felder zurück.
	angaben: async ({ request, cookies, locals, params }) => {
		const userId = locals.user.id;
		const modul = await db.getModule(userId, params.id);
		if (!modul) error(404, 'Modul nicht gefunden');

		const daten = Object.fromEntries(await request.formData());
		const abgabe = await db.getDeadline(userId, String(daten.id ?? ''));
		// Auch ein eigener Termin aus einem anderen Modul wird hier nicht geändert
		if (!abgabe || abgabe.moduleId !== modul._id) nichtGefunden(cookies, modul._id);

		const { ok, fehler, werte } = pruefeAngaben(daten, abgabe.typ);
		if (!ok) return fail(400, { id: abgabe._id, fehler, werte });

		if (!(await db.updateDeadline(userId, abgabe._id, werte))) nichtGefunden(cookies, modul._id);

		setzeFlash(cookies, 'erfolg', abgabeGespeichert({ titel: abgabe.titel }));
		redirect(303, `/module/${modul._id}#termin-${abgabe._id}`);
	}
};

// Der Termin wurde inzwischen gelöscht oder gehört nicht hierher: roter Toast, zurück in den Space.
// redirect() wirft eine Ausnahme, danach läuft die Action nicht weiter.
function nichtGefunden(cookies, modulId) {
	setzeFlash(cookies, 'fehler', ABGABE_NICHT_GEFUNDEN);
	redirect(303, `/module/${modulId}`);
}
