// Logik für «Modul aus PDFs» (10g Teil B, US-17): reine Funktionen ohne Datenbank und ohne KI,
// getestet in modul-import.test.js. Die Termine laufen über dieselben Funktionen wie in import.js.
//
// Ablauf: pruefeModulPdfs → KI liest (server/ki-import.js) → bereinigeModul → fuelleLeere (eigene
// Eingaben gewinnen) → Formular prüfen → speichern.

import { MAX_PDF_BYTES, IMPORT_MELDUNGEN, pruefePdf } from '#lib/import.js';
import { MAX_LEISTUNGSNACHWEISE } from '#lib/konstanten.js';

export const MODUL_MELDUNGEN = {
	...IMPORT_MELDUNGEN,
	'zu-gross': 'Die PDFs sind zusammen zu gross. Erlaubt sind höchstens 4 MB.',
	'zu-lang': 'Die PDFs sind zu lang. Modulbeschreibung und Semesterprogramm haben wenige Seiten.',
	'keine-modulunterlagen': 'Es wurde keine Modulbeschreibung und kein Semesterprogramm erkannt.'
};

// Zwei Dateifelder, beide freiwillig, mindestens eines. Gibt { grund } oder { beschreibung, programm }.
export async function pruefeModulPdfs(beschreibungDateien, programmDateien) {
	const ergebnisse = await Promise.all([beschreibungDateien, programmDateien].map(pruefePdf));
	const abgelehnt = ergebnisse.find(({ grund }) => grund && grund !== 'keine-datei');
	if (abgelehnt) return { grund: abgelehnt.grund };

	const [beschreibung, programm] = ergebnisse.map(({ datei }) => datei);
	if (!beschreibung && !programm) return { grund: 'keine-datei' };
	// Netlify nimmt die ganze Anfrage nur bis rund 4,5 MB an, darum zählt die Summe
	if ((beschreibung?.size ?? 0) + (programm?.size ?? 0) > MAX_PDF_BYTES) {
		return { grund: 'zu-gross' };
	}
	return { beschreibung, programm };
}

// «w.BA.XX.3ITPM-WIN.XX» → «ITPM»: letzter Teil vor dem Bindestrich, ohne die führende Ziffer.
// Passt der Code nicht in dieses Muster, bleibt das Feld leer (nichts erfinden).
export function kuerzelAusCode(code) {
	const teile = typeof code === 'string' ? code.trim().split('-')[0].split('.') : [];
	if (teile.length < 3) return '';
	return teile.at(-1).replace(/^\d+/, '').slice(0, 10);
}

function kuerze(wert, maxLaenge) {
	return typeof wert === 'string' ? wert.trim().slice(0, maxLaenge) : '';
}

// «HS26», auch aus «2026.HS» (so steht es in den Modulbeschreibungen)
function leseSemester(wert) {
	const semester = kuerze(wert, 10)
		.toUpperCase()
		.replace(/^20(\d\d)\.(HS|FS)$/, '$2$1');
	return /^(HS|FS)\d{2}$/.test(semester) ? semester : '';
}

// Ganze Zahl von 0 bis max, auch als «60.00%»; alles andere ergibt ''
function leseZahl(wert, max) {
	const treffer = /^(\d{1,3})(?:[.,]0+)?\s*%?$/.exec(kuerze(wert, 12));
	return treffer && Number(treffer[1]) <= max ? Number(treffer[1]) : '';
}

function bereinigeNachweis(nachweis) {
	const bewertung = kuerze(nachweis?.bewertung, 20).toLowerCase();
	return {
		name: kuerze(nachweis?.name, 100),
		form: kuerze(nachweis?.form, 100),
		bewertung: bewertung === 'note' || bewertung === 'passfail' ? bewertung : '',
		gewichtung: leseZahl(nachweis?.gewichtung, 100),
		// 0 Minuten heisst: keine Dauer
		dauer: leseZahl(nachweis?.dauer, 999) || ''
	};
}

// Der KI wird nicht vertraut: alles gekürzt, Unpassendes geleert. Gleiche Feldnamen wie das Formular.
export function bereinigeModul(modul, leistungsnachweise) {
	const ects = leseZahl(modul?.ects, 30);
	const liste = Array.isArray(leistungsnachweise) ? leistungsnachweise : [];
	return {
		name: kuerze(modul?.name, 100),
		kuerzel: kuerzelAusCode(modul?.modulcode),
		semester: leseSemester(modul?.semester),
		ects: ects ? String(ects) : '',
		dozierende: kuerze(modul?.dozierende, 200),
		sprache: kuerze(modul?.sprache, 40),
		praesenz: kuerze(modul?.praesenz, 500),
		leistungsnachweise: liste
			.map(bereinigeNachweis)
			.filter((nachweis) => nachweis.name !== '')
			.slice(0, MAX_LEISTUNGSNACHWEISE)
	};
}

// Setzt Werte aus dem PDF nur in leere Felder. Eigene Notizen füllt die KI nie, die Liste der
// Leistungsnachweise nur, wenn noch keine da ist. Beim neuen Modul ist das Semester vorbelegt
// (`vorbelegung`): Steht noch diese Vorgabe drin, gewinnt das PDF, eine eigene Wahl bleibt.
export function fuelleLeere(eingaben, ausPdf, { vorbelegung } = {}) {
	const werte = { ...eingaben };
	for (const [feld, wert] of Object.entries(ausPdf)) {
		if (feld === 'notizen' || wert === '') continue;
		const leer = feld === 'leistungsnachweise' ? !werte[feld]?.length : (werte[feld] ?? '') === '';
		const nurVorgabe = feld === 'semester' && werte.semester === vorbelegung;
		if (leer || nurVorgabe) werte[feld] = wert;
	}
	return werte;
}
