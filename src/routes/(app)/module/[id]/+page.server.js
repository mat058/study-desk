import { error, fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { pruefeAngaben, pruefeNachweisNote, bewertungVon } from '#lib/validierung.js';
import {
	ohneNurKalender,
	bereiteZeileAuf,
	frueherText,
	abgabeGespeichert,
	ABGABE_NICHT_GEFUNDEN
} from '#lib/abgaben.js';
import { modulKennzahlen } from '#lib/dashboard.js';
import {
	nachweisMeldung,
	modulnoteMeldung,
	berechneteNote,
	NACHWEIS_VERALTET
} from '#lib/module.js';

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
	const { dozierendeEmail, note } = modul;
	// «Infos zum Modul» (US-17); Module von früher haben diese Felder noch nicht
	const { sprache, praesenz, notizen, leistungsnachweise } = modul;
	return {
		offen: gewaehlt ? detailsVon(gewaehlt) : null,
		// «?nachweis=<Position>» öffnet das Notenfeld in der Zeile (geht ohne JavaScript, D68)
		nachweis: alsPosition(url.searchParams.get('nachweis')),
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
			leistungsnachweise,
			// Für den Vergleich mit der berechneten Note (D68)
			note
		},
		abgaben: abgaben.map((abgabe) => bereiteZeileAuf(abgabe, modulNachId, jetzt)),
		zaehler: modulKennzahlen(abgaben, jetzt)
	};
}

// Position eines Leistungsnachweises aus Adresse oder Formular; -1, wenn es keine Zahl ist
function alsPosition(wert) {
	return typeof wert === 'string' && /^\d$/.test(wert) ? Number(wert) : -1;
}

// Was die aufgeklappten Details eines Termins brauchen (keine userId an den Browser).
// Ältere Einträge haben einzelne Felder noch nicht; ohne `bewertung` erkennt bewertungVon sie an der
// Gewichtung.
function detailsVon(abgabe) {
	const { _id, titel, typ } = abgabe;
	return {
		_id,
		titel,
		typ,
		bewertung: bewertungVon(abgabe),
		ort: abgabe.ort ?? '',
		hinweis: abgabe.hinweis ?? '',
		notiz: abgabe.notiz ?? '',
		frueher: frueherText(abgabe)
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
	},

	// Note oder Ergebnis eines Leistungsnachweises; leer löscht sie (D68)
	nachweisNote: async ({ request, cookies, locals, params }) => {
		const userId = locals.user.id;
		const modul = await db.getModule(userId, params.id);
		if (!modul) error(404, 'Modul nicht gefunden');

		const daten = Object.fromEntries(await request.formData());
		const index = alsPosition(daten.index);
		const name = String(daten.name ?? '');
		const nachweis = modul.leistungsnachweise?.[index];
		const benotbar = nachweis?.bewertung === 'note' || nachweis?.bewertung === 'passfail';
		if (!benotbar || nachweis.name !== name) veraltet(cookies, modul._id);

		const { ok, fehler, werte } = pruefeNachweisNote(daten, nachweis.bewertung);
		if (!ok) return fail(400, { nachweis: index, fehler, werte });

		if (!(await db.setzeNachweisNote(userId, modul._id, index, name, werte))) {
			veraltet(cookies, modul._id);
		}

		setzeFlash(cookies, 'erfolg', nachweisMeldung(name, werte));
		redirect(303, `/module/${modul._id}#nachweis-${index}`);
	},

	// «Als Modulnote übernehmen» (D68). Die Note rechnet der Server aus den gespeicherten Nachweisen;
	// die Werte aus dem Formular sind nur die Kontrolle, dass man denselben Stand gesehen hat.
	modulnote: async ({ request, cookies, locals, params }) => {
		const userId = locals.user.id;
		const modul = await db.getModule(userId, params.id);
		if (!modul) error(404, 'Modul nicht gefunden');

		const daten = await request.formData();
		const gezeigt = Number(daten.get('note'));
		// Die Modulnote, die der Knopf zu ersetzen angeboten hat ('' = noch keine)
		const bisher = String(daten.get('bisher') ?? '');
		const berechnet = berechneteNote(modul.leistungsnachweise);
		const anders = String(modul.note ?? '') !== bisher;
		if (!berechnet?.komplett || berechnet.note !== gezeigt || anders) veraltet(cookies, modul._id);

		if (!(await db.setzeModulNote(userId, modul._id, berechnet.note))) {
			veraltet(cookies, modul._id);
		}

		setzeFlash(cookies, 'erfolg', modulnoteMeldung(modul.name, berechnet.note));
		redirect(303, `/module/${modul._id}#modulnote`);
	}
};

// Die Liste wurde inzwischen geändert (z. B. in einem zweiten Tab): lieber nichts speichern
function veraltet(cookies, modulId) {
	setzeFlash(cookies, 'fehler', NACHWEIS_VERALTET);
	redirect(303, `/module/${modulId}`);
}

// Der Termin wurde inzwischen gelöscht oder gehört nicht hierher: roter Toast, zurück in den Space.
// redirect() wirft eine Ausnahme, danach läuft die Action nicht weiter.
function nichtGefunden(cookies, modulId) {
	setzeFlash(cookies, 'fehler', ABGABE_NICHT_GEFUNDEN);
	redirect(303, `/module/${modulId}`);
}
