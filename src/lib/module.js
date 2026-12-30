// Reine Hilfsfunktionen für die Modulseiten (ohne Datenbank, mit Vitest getestet).
// `module` ist die Liste der Module des Users, wie sie db.getModules liefert.

import { vergleicheSemesterNeuesteZuerst } from '#lib/semester.js';
import { formatiereSchnitt, formatiereZahl } from '#lib/noten.js';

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

// Für «Alle Semester»: eine Gruppe pro Semester, neuestes zuerst, mit Anzahl (10r)
export function gruppiereNachSemester(module) {
	return semesterAuswahl(module).map((semester) => {
		const eigene = module.filter((modul) => modul.semester === semester);
		return { semester, module: eigene, anzahl: eigene.length };
	});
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

function wirdMitGeloescht(anzahl, text) {
	return `${text} ${anzahl === 1 ? 'wird' : 'werden'} mit gelöscht.`;
}

// Text in der Rückfrage vor dem Löschen (D30, D64: die Anzahlen werden genannt)
export function rueckfrageText(anzahl, sessions = 0) {
	const saetze = [];
	if (anzahl > 0) saetze.push(wirdMitGeloescht(anzahl, abgabenText(anzahl)));
	if (sessions > 0) {
		const text = sessions === 1 ? '1 Lernsession' : `${sessions} Lernsessions`;
		saetze.push(wirdMitGeloescht(sessions, text));
	}
	return saetze.join(' ') || 'Dieses Modul hat noch keine Termine.';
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
export function modulMitTerminenMeldung(kuerzel, anzahl, imKalender = 0) {
	if (anzahl === 0) return speichernMeldung(kuerzel);
	const termine = anzahl === 1 ? 'Termin' : 'Terminen';
	const meldung = `Modul «${kuerzel}» mit ${anzahl} ${termine} gespeichert.`;
	return imKalender > 0 ? `${meldung} Präsenzpflicht steht im Kalender.` : meldung;
}

// Link für «E-Mail schreiben». Kodiert, damit eine Eingabe wie «a@b.ch?bcc=…» nichts anhängen kann.
export function mailtoAdresse(email) {
	return `mailto:${encodeURIComponent(email).replace('%40', '@')}`;
}

// --- Leistungsnachweise mit Note (D68) ---

// «schriftlich · 90 Min.» unter der Bezeichnung; nur was angegeben ist
export function formUndDauer({ form, dauer }) {
	return [form, dauer ? `${dauer} Min.` : ''].filter(Boolean).join(' · ');
}

// Beim Bearbeiten eines Moduls baut das Formular die Liste neu auf. Noten und Ergebnisse stehen nicht
// im Formular: Sie werden aus den gespeicherten Nachweisen übernommen. `alt` (Position) und `altname`
// (Name beim Öffnen) sagen, aus welchem Eintrag eine Zeile stammt; neue Zeilen haben beides nicht und
// erben nichts. Passt die Bewertung nicht mehr, fällt die Angabe weg.
export function uebernimmNoten(neu = [], gespeichert = []) {
	const alte = findeAlte(neu, gespeichert);
	return neu.map(({ alt, altname, ...nachweis }, i) => {
		if (nachweis.bewertung === 'note' && typeof alte[i]?.note === 'number') {
			return { ...nachweis, note: alte[i].note };
		}
		if (nachweis.bewertung === 'passfail' && alte[i]?.bestanden) {
			return { ...nachweis, bestanden: alte[i].bestanden };
		}
		return nachweis;
	});
}

// Der gespeicherte Eintrag zu jeder Formularzeile. Jeder wird höchstens einmal vergeben, und die
// sichereren Regeln laufen zuerst, damit keine unsichere ihnen den Eintrag wegschnappt.
function findeAlte(neu, gespeichert) {
	const alte = new Array(neu.length);
	const vergeben = new Set();
	const nimm = (i, index) => {
		if (alte[i] || index < 0 || !gespeichert[index] || vergeben.has(index)) return;
		vergeben.add(index);
		alte[i] = gespeichert[index];
	};
	// Position des Eintrags mit diesem Namen, -1 wenn es keinen oder mehrere gibt
	const einziger = (name) => {
		const index = gespeichert.findIndex((eintrag) => eintrag.name === name);
		return gespeichert.filter((eintrag) => eintrag.name === name).length === 1 ? index : -1;
	};
	const einmalImFormular = (name) => neu.filter((zeile) => zeile.name === name).length === 1;

	// 1. Der Name in der Zeile ist eindeutig: Die Note folgt ihm, auch wenn Zeilen getauscht wurden
	neu.forEach(({ name, altname }, i) => {
		if (altname && einmalImFormular(name)) nimm(i, einziger(name));
	});
	// 2. Umbenannt oder gleiche Namen: dieselbe Position mit demselben alten Namen
	neu.forEach(({ alt, altname }, i) => {
		if (altname && gespeichert[Number(alt)]?.name === altname) nimm(i, Number(alt));
	});
	// 3. Inzwischen verschoben (zweiter Tab): nur, wenn der alte Name eindeutig ist
	neu.forEach(({ altname }, i) => {
		if (altname) nimm(i, einziger(altname));
	});
	return alte;
}

// Hat inzwischen jemand (zweiter Tab) einen Nachweis umbenannt oder gelöscht, aus dem eine Zeile
// stammt? Dann würde Speichern seine Note verlieren.
export function formularVeraltet(neu = [], gespeichert = []) {
	return neu.some(
		({ altname }) => altname && !gespeichert.some((eintrag) => eintrag.name === altname)
	);
}

export const NACHWEIS_VERALTET =
	'Die Leistungsnachweise wurden inzwischen geändert. Nichts gespeichert.';

export function modulnoteMeldung(name, note) {
	return `Modulnote ${formatiereZahl(note)} für «${name}» gespeichert.`;
}

// werte: { note } oder { bestanden }
export function nachweisMeldung(name, werte) {
	if (werte.bestanden !== undefined) return `Ergebnis für «${name}» gespeichert.`;
	return werte.note === '' ? `Note von «${name}» entfernt.` : `Note für «${name}» gespeichert.`;
}

// Die Note aus den Leistungsnachweisen (D68): nach Gewicht gemittelt über die Nachweise mit Note UND
// Gewicht über 0, auf zwei Stellen gerundet; null, wenn es keinen gibt.
//   gewicht  – wie viel Prozent der Modulnote darin stecken
//   komplett – alle benoteten Nachweise mit Gewicht haben eine Note, zusammen genau 100 %
// Zur Modulnote wird sie nie von selbst, nur mit dem Knopf im Modul-Space.
export function berechneteNote(nachweise = []) {
	const benotet = nachweise.filter((n) => n.bewertung === 'note' && n.gewichtung > 0);
	const zaehlen = benotet.filter((n) => typeof n.note === 'number');
	if (zaehlen.length === 0) return null;
	const gewicht = zaehlen.reduce((summe, n) => summe + n.gewichtung, 0);
	const punkte = zaehlen.reduce((summe, n) => summe + n.note * n.gewichtung, 0);
	return {
		note: Number(formatiereSchnitt(punkte / gewicht)),
		gewicht,
		komplett: zaehlen.length === benotet.length && gewicht === 100
	};
}
