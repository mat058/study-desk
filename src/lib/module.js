// Reine Hilfsfunktionen für die Modulseiten (ohne Datenbank, mit Vitest getestet).
// `module` ist die Liste der Module des Users, wie sie db.getModules liefert.

import { vergleicheSemesterNeuesteZuerst } from '#lib/semester.js';
import { BEWERTUNGEN } from '#lib/validierung.js';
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

// --- Leistungsnachweise und Termine im Modul (10r, D63) ---
// Gespeichert ist keine Verknüpfung. Zugeordnet wird darum nur, was sicher ist (Entscheid Matteo:
// gleicher Typ und ähnlicher Name, im Zweifel nicht). Ein nicht zugeordneter Nachweis bleibt sichtbar.

// «Abgabe Projektbericht (Woche 5)» → ['abgabe', 'projektbericht']
function woerter(name) {
	return String(name ?? '')
		.normalize('NFC')
		.toLocaleLowerCase('de-CH')
		.replace(/\((woche \d+|fakultativ)\)/g, ' ')
		.split(/[^\p{L}\p{N}]+/u)
		.filter(Boolean);
}

// Ein Nachweis hat keinen Typ: Er wird aus dem Namen gelesen; '' = unklar. Die Reihenfolge zählt
// («Projektpräsentation» ist eine Präsentation, keine Arbeit).
const TYP_WOERTER = [
	['pruefung', /prüfung|klausur|\btest\b|quick check/],
	['praesentation', /präsentation|vortrag/],
	['uebung', /übung/],
	['abgabe', /arbeit|bericht|abgabe/]
];

export function typAusName(name) {
	const text = woerter(name).join(' ');
	return TYP_WOERTER.find(([, muster]) => muster.test(text))?.[0] ?? '';
}

const gleicherName = (nachweis, termin) =>
	woerter(nachweis.name).join(' ') === woerter(termin.titel).join(' ');

// Gleicher Typ, alle Wörter des einen Namens im anderen und dieselben Zahlen («LN 1» ≠ «LN 2»)
function aehnlich(nachweis, termin) {
	if (typAusName(nachweis.name) !== termin.typ) return false;
	const a = woerter(nachweis.name);
	const b = woerter(termin.titel);
	const zahlen = (liste) =>
		liste
			.filter((wort) => /\d/.test(wort))
			.sort()
			.join(' ');
	const enthalten = (kurz, lang) => kurz.every((wort) => lang.includes(wort));
	return zahlen(a) === zahlen(b) && (enthalten(a, b) || enthalten(b, a));
}

// Ergebnis: { zuTermin: Map Termin-ID → Nachweis, ohne: [Nachweise ohne sicheren Termin] }.
// Erst die identischen Namen (hier zählt der Typ nicht), dann die ähnlichen.
export function ordneNachweise(nachweise = [], termine = []) {
	const zuTermin = new Map();
	let ohne = [...nachweise];
	for (const passt of [gleicherName, aehnlich]) {
		const frei = termine.filter((termin) => !zuTermin.has(termin._id));
		const nichtZugeordnet = [];
		for (const nachweis of ohne) {
			const termin = eindeutigerTermin(nachweis, ohne, frei, passt);
			if (termin) zuTermin.set(termin._id, nachweis);
			else nichtZugeordnet.push(nachweis);
		}
		ohne = nichtZugeordnet;
	}
	return { zuTermin, ohne };
}

// Nur eins zu eins: genau ein passender Termin, und kein anderer Nachweis will denselben
function eindeutigerTermin(nachweis, alle, termine, passt) {
	const passende = termine.filter((termin) => passt(nachweis, termin));
	if (passende.length !== 1) return undefined;
	const [termin] = passende;
	const umstritten = alle.some((anderer) => anderer !== nachweis && passt(anderer, termin));
	return umstritten ? undefined : termin;
}

// «schriftlich · Note · 60 % · 90 Min.»; nur was angegeben ist, 0 % zählt als Angabe
export function nachweisText({ form, bewertung, gewichtung, dauer }) {
	return [
		form,
		bewertung ? BEWERTUNGEN.find((eintrag) => eintrag.wert === bewertung)?.label : '',
		typeof gewichtung === 'number' ? `${gewichtung} %` : '',
		dauer ? `${dauer} Min.` : ''
	]
		.filter(Boolean)
		.join(' · ');
}

// --- Leistungsnachweise mit Note (D68) ---

// «schriftlich · 90 Min.» unter der Bezeichnung; nur was angegeben ist
export function formUndDauer({ form, dauer }) {
	return [form, dauer ? `${dauer} Min.` : ''].filter(Boolean).join(' · ');
}

// Beim Bearbeiten eines Moduls baut das Formular die Liste neu auf. Noten und Ergebnisse stehen nicht
// im Formular: Sie werden aus den gespeicherten Nachweisen übernommen. `alt` (Position) und `altname`
// (Name beim Öffnen) sagen, aus welchem Eintrag eine Zeile stammt; neue Zeilen haben beides nicht.
// Passt die Bewertung nicht mehr, fällt die Angabe weg.
export function uebernimmNoten(neu = [], gespeichert = []) {
	const vergeben = new Set();
	// Zuerst die sicheren Treffer (Position und Name), damit kein anderer sie wegschnappt
	const treffer = neu.map(({ alt, altname }) => {
		const index = Number(alt);
		if (!altname || gespeichert[index]?.name !== altname || vergeben.has(index)) return undefined;
		vergeben.add(index);
		return gespeichert[index];
	});
	return neu.map(({ alt, altname, ...nachweis }, i) => {
		let alte = treffer[i];
		// Inzwischen verschoben (zweiter Tab): nur, wenn der Name eindeutig ist
		if (!alte && altname) {
			const gleiche = gespeichert.filter((eintrag) => eintrag.name === altname);
			const index = gespeichert.indexOf(gleiche[0]);
			if (gleiche.length === 1 && !vergeben.has(index)) {
				vergeben.add(index);
				alte = gleiche[0];
			}
		}
		if (nachweis.bewertung === 'note' && typeof alte?.note === 'number') {
			return { ...nachweis, note: alte.note };
		}
		if (nachweis.bewertung === 'passfail' && alte?.bestanden) {
			return { ...nachweis, bestanden: alte.bestanden };
		}
		return nachweis;
	});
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
