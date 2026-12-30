import { error, fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { setzeFlash } from '#lib/server/flash.js';
import { uebrigeImporte, leseModulAusPdfs } from '#lib/server/import-ablauf.js';
import { istKiVerfuegbar } from '#lib/server/ki-import.js';
import { fuelleLeere } from '#lib/modul-import.js';
import { pruefeModul } from '#lib/validierung.js';
import { aktuellesSemester, semesterOptionen } from '#lib/semester.js';
import { heuteZuerich } from '#lib/datum.js';
import {
	istKuerzelFrei,
	speichernMeldung,
	loeschMeldung,
	uebernimmNoten,
	formularVeraltet,
	NACHWEIS_VERALTET,
	MODUL_NICHT_GEFUNDEN
} from '#lib/module.js';
import { nachtragFehler } from '#lib/noten.js';

// Modul bearbeiten und löschen (Mockup M09 und M14, US-05)

// Das Modul gibt es nicht mehr (z. B. in einem zweiten Tab gelöscht): roter Toast und zurück zur Liste.
// redirect() wirft eine Ausnahme: Nach dem Aufruf läuft die Action nicht weiter, darum darf der Code
// danach ohne weitere Prüfung mit dem Modul arbeiten (wie bei error() in den load-Funktionen).
function nichtGefunden(cookies) {
	setzeFlash(cookies, 'fehler', MODUL_NICHT_GEFUNDEN);
	redirect(303, '/module');
}

export async function load({ locals, params }) {
	// Vier unabhängige Abfragen gleichzeitig (#78), jede nach userId gefiltert
	const [modul, uebrig, abgabenAnzahl, sessionAnzahl] = await Promise.all([
		db.getModule(locals.user.id, params.id),
		uebrigeImporte(locals.user.id),
		// Für die Rückfrage vor dem Löschen (D30): Wie viele Abgaben gehen mit?
		db.countDeadlinesOfModule(locals.user.id, params.id),
		db.countLernzeitenOfModule(locals.user.id, params.id)
	]);
	if (!modul) error(404, 'Modul nicht gefunden');

	const { _id, name, kuerzel, semester, ects, dozierende, farbe } = modul;
	const { dozierendeEmail } = modul;
	// Alten Modulen fehlen die Felder aus US-17; das Formular zeigt sie dann leer
	const { sprache, praesenz, notizen, leistungsnachweise } = modul;
	return {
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
			// alt und altname gehen versteckt mit, damit die Noten erhalten bleiben (D68)
			leistungsnachweise: leistungsnachweise?.map((nachweis, i) => ({
				...nachweis,
				alt: i,
				altname: nachweis.name
			}))
		},
		pdf: { verfuegbar: istKiVerfuegbar(), uebrig },
		abgabenAnzahl,
		sessionAnzahl,
		// Das gespeicherte Semester bleibt wählbar, auch wenn es weit zurückliegt
		semesterOptionen: semesterOptionen(aktuellesSemester(heuteZuerich()), semester)
	};
}

export const actions = {
	// Aus PDF ausfüllen (US-17): nur leere Felder, gespeichert wird erst mit «Modul speichern».
	// Termine werden hier nicht übernommen, dafür gibt es den Import mit Duplikatschutz.
	lesen: async ({ request, cookies, locals, params }) => {
		const modul = await db.getModule(locals.user.id, params.id);
		if (!modul) nichtGefunden(cookies);

		const formular = await request.formData();
		const eingaben = pruefeModul(Object.fromEntries(formular)).werte;
		const ergebnis = await leseModulAusPdfs(locals.user.id, formular, modul.semester);
		if (ergebnis.grund) {
			return fail(ergebnis.status, { grund: ergebnis.grund, werte: eingaben });
		}
		return { gelesen: true, werte: fuelleLeere(eingaben, ergebnis.modul) };
	},

	speichern: async ({ request, cookies, locals, params }) => {
		const alle = await db.getAlleModule(locals.user.id);
		const bestehende = alle.filter((modul) => !modul.nurNote);
		const gespeichert = bestehende.find((modul) => modul._id === params.id);
		if (!gespeichert) nichtGefunden(cookies);

		const daten = Object.fromEntries(await request.formData());
		const { ok, fehler, werte } = pruefeModul(daten);
		const meldung = 'Noch nichts gespeichert: Bitte die rot markierten Felder korrigieren.';
		if (!ok) return fail(400, { fehler, werte, meldung });

		const doppelt = {};
		// Eigene ID ausnehmen: Das Modul darf sein eigenes Kürzel behalten
		if (!istKuerzelFrei(bestehende, werte.kuerzel, werte.semester, params.id)) {
			doppelt.kuerzel = `Kürzel ${werte.kuerzel} existiert in ${werte.semester} bereits.`;
		}
		// Auch über neuen Namen oder neues Semester darf kein Nachtrag doppelt entstehen (#110)
		const nachtrag = nachtragFehler(alle, werte.name, werte.semester);
		if (nachtrag) doppelt.name = nachtrag;
		if (Object.keys(doppelt).length > 0) return fail(400, { fehler: doppelt, werte, meldung });

		if (formularVeraltet(werte.leistungsnachweise, gespeichert.leistungsnachweise)) {
			return fail(400, { werte, meldung: `${NACHWEIS_VERALTET} Bitte die Seite neu laden.` });
		}

		const modul = await db.updateModule(locals.user.id, params.id, {
			...werte,
			// Noten kommen nur aus der Datenbank, nie aus dem Formular
			leistungsnachweise: uebernimmNoten(werte.leistungsnachweise, gespeichert.leistungsnachweise)
		});
		if (!modul) nichtGefunden(cookies);

		setzeFlash(cookies, 'erfolg', speichernMeldung(modul.kuerzel));
		redirect(303, `/module?semester=${modul.semester}`);
	},

	loeschen: async ({ cookies, locals, params }) => {
		// Erst lesen, um das Kürzel für die Meldung zu kennen; danach ist das Modul weg
		const modul = await db.getModule(locals.user.id, params.id);
		if (!modul) nichtGefunden(cookies);

		const anzahlAbgaben = await db.deleteModule(locals.user.id, params.id);
		if (anzahlAbgaben === null) nichtGefunden(cookies);

		setzeFlash(cookies, 'erfolg', loeschMeldung(modul.kuerzel, anzahlAbgaben));
		// Wie nach dem Speichern: zurück in das Semester des gelöschten Moduls
		redirect(303, `/module?semester=${modul.semester}`);
	}
};
