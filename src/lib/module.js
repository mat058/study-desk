// Reine Hilfsfunktionen für die Modulseiten (ohne Datenbank, mit Vitest getestet).
// `module` ist die Liste der Module des Users, wie sie db.getModules liefert.

import { vergleicheSemesterNeuesteZuerst } from '#lib/semester.js';

// Anzahl und ECTS-Summe für die Kopfzeile («HS26 · 5 Module · 21 ECTS»)
export function modulStatistik(module) {
	return {
		anzahl: module.length,
		ects: module.reduce((summe, modul) => summe + modul.ects, 0)
	};
}

// Summe der Gewichtungen aller Leistungsnachweise; null, wenn keine angegeben ist (US-17).
// Weicht sie von 100 ab, zeigt die Seite einen Hinweis, keinen Fehler.
export function summeGewichtung(leistungsnachweise = []) {
	const werte = leistungsnachweise
		.map((nachweis) => nachweis.gewichtung)
		.filter((wert) => typeof wert === 'number');
	return werte.length === 0 ? null : werte.reduce((summe, wert) => summe + wert, 0);
}

// Alle Semester, in denen der User Module hat: ohne Doppelte, neuestes zuerst
export function semesterAuswahl(module) {
	const semester = [...new Set(module.map((modul) => modul.semester))];
	return semester.sort(vergleicheSemesterNeuesteZuerst);
}

// Welches Semester zeigt die Übersicht? `param` kommt aus ?semester=… und ist Benutzereingabe:
// 'alle' zeigt alles, ein Semester aus der Liste filtert, alles andere ergibt das neueste Semester.
// Ohne Module gibt es kein Semester, dann 'alle'.
export function waehleSemester(param, semesterListe) {
	if (param === 'alle') return 'alle';
	if (semesterListe.includes(param)) return param;
	return semesterListe[0] ?? 'alle';
}

// Ist das Kürzel im Semester noch frei? Gross-/Kleinschreibung zählt nicht («pt» = «PT»).
// `eigeneId` nimmt beim Bearbeiten das Modul selbst aus der Prüfung aus.
export function istKuerzelFrei(module, kuerzel, semester, eigeneId = null) {
	const gesucht = kuerzel.trim().toLowerCase();
	return !module.some(
		(modul) =>
			modul._id !== eigeneId &&
			modul.semester === semester &&
			modul.kuerzel.trim().toLowerCase() === gesucht
	);
}

// Farbe für den Style: nur ein echter Hex-Wert wird übernommen, sonst Grau.
// Die Farbe kommt aus der Datenbank; so landet nie fremder Text in einem style-Attribut.
export function sichereFarbe(farbe) {
	return /^#[0-9a-f]{6}$/i.test(farbe) ? farbe : '#64748b';
}

function abgabenText(anzahl) {
	return anzahl === 1 ? '1 Termin' : `${anzahl} Termine`;
}

// Text in der Rückfrage vor dem Löschen (D30: die Anzahl wird genannt)
export function rueckfrageText(anzahl) {
	if (anzahl === 0) return 'Dieses Modul hat noch keine Termine.';
	return `${abgabenText(anzahl)} ${anzahl === 1 ? 'wird' : 'werden'} mit gelöscht.`;
}

// Fehlertext (roter Toast), wenn ein Modul beim Speichern oder Löschen nicht mehr existiert,
// z. B. weil es in einem zweiten Tab schon gelöscht wurde
export const MODUL_NICHT_GEFUNDEN = 'Modul nicht gefunden – vielleicht wurde es schon gelöscht.';

export function speichernMeldung(kuerzel) {
	return `Modul «${kuerzel}» gespeichert.`;
}

export function loeschMeldung(kuerzel, anzahlAbgaben) {
	const mitgeloescht = anzahlAbgaben > 0 ? `, ${abgabenText(anzahlAbgaben)} mitgelöscht` : '';
	return `Modul «${kuerzel}» gelöscht${mitgeloescht}.`;
}

// Nach «Modul aus PDFs»: Modul und Termine werden zusammen gespeichert (US-17)
export function modulMitTerminenMeldung(kuerzel, anzahl) {
	if (anzahl === 0) return speichernMeldung(kuerzel);
	return `Modul «${kuerzel}» mit ${anzahl} ${anzahl === 1 ? 'Termin' : 'Terminen'} gespeichert.`;
}

// Link für «E-Mail schreiben». Kodiert, damit eine Eingabe wie «a@b.ch?bcc=…» nichts anhängen kann.
export function mailtoAdresse(email) {
	return `mailto:${encodeURIComponent(email).replace('%40', '@')}`;
}
