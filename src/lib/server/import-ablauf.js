// Ablauf rund um die KI-Importe, gemeinsam für «Semesterplan importieren» und «Modul aus PDFs».

import db from '#lib/server/db.js';
import { istKiVerfuegbar, leseModulPdfs } from '#lib/server/ki-import.js';
import { LIMIT_KONTO, LIMIT_MONAT } from '#lib/import.js';
import { pruefeModulPdfs, bereinigeModul } from '#lib/modul-import.js';
import { heuteZuerich } from '#lib/datum.js';
import { aktuellesSemester } from '#lib/semester.js';

// Das Limit gilt für das laufende Semester, nicht für das Semester des Moduls:
// Dieses wählt der User selbst und könnte sich so beliebig viele Importe holen.
function zeitraum(heute) {
	return { semester: aktuellesSemester(heute), monat: heute.slice(0, 7) };
}

export async function uebrigeImporte(userId) {
	const gebraucht = await db.countImporte(userId, zeitraum(heuteZuerich()).semester);
	return Math.max(0, LIMIT_KONTO - gebraucht);
}

// Ruft die KI innerhalb des Limits auf. `lesen` ist eine Funktion aus ki-import.js.
// Ergebnis: { daten, heute } oder { status, grund } für fail().
export async function mitImportLimit(userId, lesen) {
	// Vor dem Aufruf der KI hochzählen, sonst umgehen zwei gleichzeitige Klicks das Limit
	const heute = heuteZuerich();
	const limit = await db.reserviereImport(userId, {
		...zeitraum(heute),
		limitKonto: LIMIT_KONTO,
		limitMonat: LIMIT_MONAT
	});
	if (limit) return { status: 429, grund: limit };

	const ergebnis = await lesen();
	if (!ergebnis.ok) {
		if (ergebnis.zurueckzaehlen) await db.gibImportZurueck(userId, zeitraum(heute));
		return { status: ergebnis.grund === 'nicht-verfuegbar' ? 503 : 400, grund: ergebnis.grund };
	}
	return { daten: ergebnis.daten, heute };
}

async function alsBase64(datei) {
	return datei && Buffer.from(await datei.arrayBuffer()).toString('base64');
}

// «PDFs lesen» auf «Neues Modul» und «Modul bearbeiten»: Dateien prüfen, KI aufrufen, Antwort
// bereinigen. Gespeichert wird nichts. Ergebnis: { modul, eintraege, heute } oder { status, grund }.
export async function leseModulAusPdfs(userId, formular, semester) {
	if (!istKiVerfuegbar()) return { status: 503, grund: 'nicht-verfuegbar' };
	// Zuerst alles prüfen, was nichts kostet
	const dateien = await pruefeModulPdfs(
		formular.getAll('beschreibung'),
		formular.getAll('programm')
	);
	if (dateien.grund) return { status: 400, grund: dateien.grund };

	const pdfs = {
		beschreibung: await alsBase64(dateien.beschreibung),
		programm: await alsBase64(dateien.programm)
	};
	const ergebnis = await mitImportLimit(userId, () => leseModulPdfs(pdfs, semester));
	if (ergebnis.grund) return ergebnis;

	const { erkannt, modul, leistungsnachweise, eintraege } = ergebnis.daten;
	if (!erkannt) return { status: 400, grund: 'keine-modulunterlagen' };
	return { modul: bereinigeModul(modul, leistungsnachweise), eintraege, heute: ergebnis.heute };
}

// Modul und Termine zusammen: Scheitern die Termine, wird das eben angelegte Modul wieder gelöscht,
// damit kein halbes Modul stehen bleibt und das Kürzel nicht belegt ist.
export async function speichereModulMitTerminen(userId, werte, abgaben) {
	const modul = await db.createModule(userId, werte);
	try {
		const anzahl = await db.createDeadlines(userId, modul._id, abgaben);
		if (anzahl === null) throw new Error('Das neue Modul wurde nicht gefunden');
		return { modul, anzahl };
	} catch (fehler) {
		// Fällt die Datenbank aus, scheitert auch das Löschen. Der erste Fehler ist der wichtige.
		try {
			await db.deleteModule(userId, modul._id);
		} catch (loeschFehler) {
			console.error('Modul ohne Termine blieb stehen:', loeschFehler.name);
		}
		throw fehler;
	}
}
