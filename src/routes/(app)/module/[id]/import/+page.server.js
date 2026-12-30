import { error, fail, redirect } from '@sveltejs/kit';
import db from '#lib/server/db.js';
import { istNurKalender } from '#lib/konstanten.js';
import { setzeFlash } from '#lib/server/flash.js';
import { mitImportLimit, uebrigeImporte } from '#lib/server/import-ablauf.js';
import { istKiVerfuegbar, leseSemesterprogramm } from '#lib/server/ki-import.js';
import { heuteZuerich } from '#lib/datum.js';
import {
	MAX_ZEILEN,
	pruefePdf,
	bereinigeVorschlaege,
	ergaenzeGruende,
	waehleVor,
	waehleNeueDuplikateAb,
	leseZeilen,
	leseFrist,
	pruefeZeilen,
	importMeldung
} from '#lib/import.js';

// Semesterprogramm (PDF) importieren (10f, US-18 bis US-20, D47): Die KI liest, der Mensch prüft.
//  ?/lesen       – PDF → Vorschläge. Speichert nichts.
//  ?/uebernehmen – geprüfte Zeilen aus der Vorschau → Datenbank.

// Fremde oder ungültige ID ergibt 404 (US-03). Gilt für load und beide Actions.
async function holeModul(userId, id) {
	const modul = await db.getModule(userId, id);
	if (!modul) error(404, 'Modul nicht gefunden');
	return modul;
}

export async function load({ locals, params }) {
	const modul = await holeModul(locals.user.id, params.id);
	return {
		modul: { _id: modul._id, name: modul.name, kuerzel: modul.kuerzel, semester: modul.semester },
		// Nur ja/nein: Der Schlüssel selbst verlässt den Server nie
		verfuegbar: istKiVerfuegbar(),
		uebrig: await uebrigeImporte(locals.user.id)
	};
}

export const actions = {
	lesen: async ({ request, locals, params }) => {
		const userId = locals.user.id;
		const modul = await holeModul(userId, params.id);
		if (!istKiVerfuegbar()) return fail(503, { grund: 'nicht-verfuegbar' });

		// Zuerst alles prüfen, was nichts kostet
		const { grund, datei } = await pruefePdf((await request.formData()).getAll('pdf'));
		if (grund) return fail(400, { grund });
		// Vor dem Import laden: Fällt die Datenbank aus, geht so kein Import verloren
		const vorhandene = await db.getDeadlines(userId, { moduleId: modul._id });

		const pdf = Buffer.from(await datei.arrayBuffer()).toString('base64');
		const ergebnis = await mitImportLimit(userId, () => leseSemesterprogramm(pdf, modul.semester));
		if (ergebnis.grund) return fail(ergebnis.status, { grund: ergebnis.grund });
		if (!ergebnis.daten.istSemesterprogramm) return fail(400, { grund: 'kein-semesterprogramm' });

		const zeilen = bereinigeVorschlaege(ergebnis.daten.eintraege);
		if (zeilen.length === 0) return fail(400, { grund: 'keine-termine' });

		return {
			zeilen: waehleVor(ergaenzeGruende(zeilen, vorhandene, ergebnis.heute)),
			gekuerzt: ergebnis.daten.eintraege.length > MAX_ZEILEN
		};
	},

	uebernehmen: async ({ request, cookies, locals, params }) => {
		const userId = locals.user.id;
		const modul = await holeModul(userId, params.id);

		const formular = await request.formData();
		const eingabe = leseZeilen(formular);
		const vorhandene = await db.getDeadlines(userId, { moduleId: modul._id });
		const auswahl = waehleNeueDuplikateAb(eingabe, vorhandene);
		const { ok, abgaben, zeilen } = pruefeZeilen(auswahl, modul._id);

		// Alles oder nichts: Bei einem Problem wird keine Zeile gespeichert, alle Eingaben bleiben
		let meldung = '';
		if (!ok) meldung = 'Noch nichts gespeichert: Bitte die rot markierten Felder korrigieren.';
		else if (auswahl.some((zeile, i) => zeile.uebernehmen !== eingabe[i].uebernehmen))
			meldung = 'Nichts gespeichert: Einträge, die es im Modul schon gibt, sind jetzt abgewählt.';
		else if (abgaben.length === 0) meldung = 'Bitte mindestens einen Eintrag ankreuzen.';
		if (meldung) {
			return fail(400, {
				zeilen: ergaenzeGruende(zeilen, vorhandene, heuteZuerich()),
				frist: leseFrist(formular),
				meldung
			});
		}

		const anzahl = await db.createDeadlines(userId, modul._id, abgaben);
		if (anzahl === null) error(404, 'Modul nicht gefunden');
		setzeFlash(
			cookies,
			'erfolg',
			importMeldung(anzahl, abgaben.filter((abgabe) => istNurKalender(abgabe.typ)).length)
		);
		redirect(303, `/module/${modul._id}`);
	}
};
