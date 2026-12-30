import { fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { istNurKalender } from '#lib/konstanten.js';
import { setzeFlash } from '#lib/server/flash.js';
import {
	uebrigeImporte,
	leseModulAusPdfs,
	speichereModulMitTerminen
} from '#lib/server/import-ablauf.js';
import { istKiVerfuegbar } from '#lib/server/ki-import.js';
import { pruefeModul } from '#lib/validierung.js';
import { aktuellesSemester } from '#lib/semester.js';
import { heuteZuerich } from '#lib/datum.js';
import { istKuerzelFrei, modulMitTerminenMeldung, uebernimmNoten } from '#lib/module.js';
import { nachtragFehler } from '#lib/noten.js';
import {
	MAX_ZEILEN,
	bereinigeVorschlaege,
	ergaenzeGruende,
	waehleVor,
	leseZeilen,
	leseFrist,
	pruefeZeilen
} from '#lib/import.js';
import { fuelleLeere } from '#lib/modul-import.js';

// Formular «Neues Modul» (Mockup M09, US-04), wahlweise aus PDFs ausgefüllt (US-17):
//  ?/lesen     – PDFs → Formular und Terminliste. Speichert nichts.
//  ?/speichern – Modul und angekreuzte Termine zusammen.
export async function load({ locals }) {
	const aktuell = aktuellesSemester(heuteZuerich());
	return {
		aktuell,
		// Vorgabe: das laufende Semester
		werte: { semester: aktuell },
		// Nur ja/nein: Der Schlüssel selbst verlässt den Server nie
		pdf: { verfuegbar: istKiVerfuegbar(), uebrig: await uebrigeImporte(locals.user.id) }
	};
}

export const actions = {
	lesen: async ({ request, locals }) => {
		const formular = await request.formData();
		// Was schon im Formular steht, bleibt: auch nach einem Fehler
		const { fehler, werte: eingaben } = pruefeModul(Object.fromEntries(formular));
		const bisherige = ergaenzeGruende(leseZeilen(formular), [], heuteZuerich());
		const aktuell = aktuellesSemester(heuteZuerich());
		// Für Programme ohne Jahreszahl: das gewählte Semester. Nur geprüft, der Wert geht in den Prompt.
		const semester = fehler.semester ? aktuell : eingaben.semester;

		const ergebnis = await leseModulAusPdfs(locals.user.id, formular, semester);
		if (ergebnis.grund) {
			return fail(ergebnis.status, {
				grund: ergebnis.grund,
				werte: eingaben,
				zeilen: bisherige,
				frist: leseFrist(formular)
			});
		}

		const zeilen = bereinigeVorschlaege(ergebnis.eintraege);
		return {
			// Ohne neue Termine bleibt die bisherige Liste samt ihrer Frist
			frist: zeilen.length > 0 ? undefined : leseFrist(formular),
			gelesen: true,
			werte: fuelleLeere(eingaben, ergebnis.modul, { vorbelegung: aktuell }),
			zeilen:
				zeilen.length > 0 ? waehleVor(ergaenzeGruende(zeilen, [], ergebnis.heute)) : bisherige,
			gekuerzt: (ergebnis.eintraege?.length ?? 0) > MAX_ZEILEN
		};
	},

	speichern: async ({ request, cookies, locals }) => {
		const userId = locals.user.id;
		const formular = await request.formData();

		// Die Prüfung im Browser ersetzt diese hier nicht: Ein Formular lässt sich umgehen
		const { fehler, werte } = pruefeModul(Object.fromEntries(formular));
		// Das neue Modul hat noch keine ID; createDeadlines setzt die richtige ein
		const termine = pruefeZeilen(leseZeilen(formular), 'neu');

		// Das Kürzel muss pro Semester eindeutig sein. Die Prüfung steht hier und nicht als DB-Index;
		// zwei gleichzeitige Absendungen könnten sie theoretisch umgehen (bekannte Grenze, D37).
		// Eine Abfrage für beide Prüfungen: Das Kürzel zählt nur unter den normalen Modulen
		const alle = await db.getAlleModule(userId);
		const bestehende = alle.filter((modul) => !modul.nurNote);
		if (!fehler.kuerzel && !istKuerzelFrei(bestehende, werte.kuerzel, werte.semester)) {
			fehler.kuerzel = `Kürzel ${werte.kuerzel} existiert in ${werte.semester} bereits.`;
		}
		// Ein schon nachgetragenes Modul würde im Schnitt doppelt zählen (#110)
		const nachtrag = nachtragFehler(alle, werte.name, werte.semester);
		if (!fehler.name && nachtrag) fehler.name = nachtrag;

		// Alles oder nichts: Bei einem Fehler wird weder das Modul noch ein Termin gespeichert
		if (Object.keys(fehler).length > 0 || !termine.ok) {
			return fail(400, {
				fehler,
				werte,
				zeilen: ergaenzeGruende(termine.zeilen, [], heuteZuerich()),
				frist: leseFrist(formular),
				meldung: 'Noch nichts gespeichert: Bitte die rot markierten Felder korrigieren.'
			});
		}

		// Ein neues Modul hat noch keine Noten; `alt`-Felder aus der Anfrage fallen weg
		const leistungsnachweise = uebernimmNoten(werte.leistungsnachweise);
		const { modul, anzahl } = await speichereModulMitTerminen(
			userId,
			{ ...werte, leistungsnachweise },
			termine.abgaben
		);
		setzeFlash(
			cookies,
			'erfolg',
			modulMitTerminenMeldung(
				modul.kuerzel,
				anzahl,
				termine.abgaben.filter((abgabe) => istNurKalender(abgabe.typ)).length
			)
		);
		redirect(303, `/module/${modul._id}`);
	}
};
